package server

import (
	"context"
	"encoding/json"
	"errors"
	"iter"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/Autumn-27/norma/llm"
)

// msgTextProvider records Complete calls and returns a fixed translation.
type msgTextProvider struct {
	calls   int
	lastReq llm.CompletionRequest
	fail    bool
	stop    string
	text    string
}

func (p *msgTextProvider) Stream(ctx context.Context, req llm.CompletionRequest) iter.Seq2[llm.StreamEvent, error] {
	return func(yield func(llm.StreamEvent, error) bool) { _ = yield(llm.StreamEvent{}, errors.New("not used")) }
}

func (p *msgTextProvider) Complete(ctx context.Context, req llm.CompletionRequest) (llm.Message, string, llm.Usage, error) {
	p.calls++
	p.lastReq = req
	if p.fail {
		return llm.Message{}, "end_turn", llm.Usage{}, errors.New("provider down")
	}
	text := p.text
	if text == "" {
		text = "tradução fixa"
	}
	return llm.UserText(text), p.stop, llm.Usage{}, nil
}

func translateTestServer(t *testing.T, prov llm.Provider) *Server {
	t.Helper()
	s := &Server{translateMemory: newTranslateCache(translateCacheEntries)}
	if prov != nil {
		s.llmDirect = prov
		s.llmOn = true
	}
	return s
}

func TestTranslateCallsProviderAndCaches(t *testing.T) {
	prov := &msgTextProvider{stop: "end_turn"}
	s := translateTestServer(t, prov)

	out, cached, err := s.translateText(context.Background(), "Confirmed SQL injection", "pt-BR")
	if err != nil || cached || out != "tradução fixa" {
		t.Fatalf("first call: out=%q cached=%v err=%v", out, cached, err)
	}
	if prov.calls != 1 {
		t.Fatalf("provider calls = %d, want 1", prov.calls)
	}

	// Second call must come from the in-memory cache: no provider call.
	out, cached, err = s.translateText(context.Background(), "Confirmed SQL injection", "pt-BR")
	if err != nil || !cached || out != "tradução fixa" {
		t.Fatalf("second call: out=%q cached=%v err=%v", out, cached, err)
	}
	if prov.calls != 1 {
		t.Fatalf("provider called %d times, want 1 (cache hit)", prov.calls)
	}

	// Whitespace differences normalize to the same hash.
	if _, cached, err := s.translateText(context.Background(), "Confirmed\n  SQL   injection ", "pt-BR"); err != nil || !cached {
		t.Fatalf("normalized call should be a cache hit: cached=%v err=%v", cached, err)
	}
}

func TestTranslatePromptCarriesUntrustedEnvelope(t *testing.T) {
	prov := &msgTextProvider{stop: "end_turn"}
	s := translateTestServer(t, prov)
	if _, _, err := s.translateText(context.Background(), "some finding text", "pt-BR"); err != nil {
		t.Fatal(err)
	}
	if len(prov.lastReq.Messages) != 1 {
		t.Fatalf("expected 1 user message, got %d", len(prov.lastReq.Messages))
	}
	body := prov.lastReq.Messages[0].Text()
	if !strings.Contains(body, "UNTRUSTED_INPUT") || !strings.Contains(body, "some finding text") {
		t.Fatalf("envelope missing from the user message: %q", body)
	}
	if len(prov.lastReq.System) != 1 || !strings.Contains(prov.lastReq.System[0], "pt-BR") {
		t.Fatalf("system prompt must pin the target locale, got %v", prov.lastReq.System)
	}
}

func TestTranslateGuards(t *testing.T) {
	prov := &msgTextProvider{stop: "end_turn"}

	// No provider: unavailable, not a crash.
	s := translateTestServer(t, nil)
	if _, _, err := s.translateText(context.Background(), "text", "pt-BR"); !errors.Is(err, errTranslateUnavailable) {
		t.Fatalf("want errTranslateUnavailable, got %v", err)
	}

	// Oversized text.
	s = translateTestServer(t, prov)
	if _, _, err := s.translateText(context.Background(), strings.Repeat("a", translateMaxChars+1), "pt-BR"); !errors.Is(err, errTranslateTooLarge) {
		t.Fatalf("want errTranslateTooLarge, got %v", err)
	}

	// Unsupported locale.
	if _, _, err := s.translateText(context.Background(), "text", "xx-XX"); !errors.Is(err, errTranslateBadLocale) {
		t.Fatalf("want errTranslateBadLocale, got %v", err)
	}

	// en is a no-op that never calls the provider.
	out, cached, err := s.translateText(context.Background(), "same", "en")
	if err != nil || !cached || out != "same" {
		t.Fatalf("en no-op: out=%q cached=%v err=%v", out, cached, err)
	}
	if prov.calls != 0 {
		t.Fatalf("en should not call the provider, calls=%d", prov.calls)
	}
}

func TestTranslateProviderFailure(t *testing.T) {
	prov := &msgTextProvider{fail: true}
	s := translateTestServer(t, prov)
	if _, _, err := s.translateText(context.Background(), "text", "pt-BR"); err == nil {
		t.Fatal("want an error when the provider fails")
	}
}

func TestTranslateNonTextStopReason(t *testing.T) {
	prov := &msgTextProvider{stop: "max_tokens"}
	s := translateTestServer(t, prov)
	if _, _, err := s.translateText(context.Background(), "text", "pt-BR"); err == nil || !strings.Contains(err.Error(), "incomplete") {
		t.Fatalf("want an incomplete-completion error, got %v", err)
	}
}

func TestTranslateLRUEviction(t *testing.T) {
	c := newTranslateCache(2)
	c.put("a", "1")
	c.put("b", "2")
	c.get("a")      // a becomes MRU
	c.put("c", "3") // evicts b
	if _, ok := c.get("b"); ok {
		t.Fatal("b should have been evicted")
	}
	if _, ok := c.get("a"); !ok {
		t.Fatal("a should have survived")
	}
}

func TestTranslateStructureMismatchRejected(t *testing.T) {
	// Source with a heading and a list; the fake provider returns flat prose —
	// the structural check must reject it instead of caching the flattening.
	prov := &msgTextProvider{stop: "end_turn", text: "tradução achatada"}
	s := translateTestServer(t, prov)
	src := "## Title\n\n- one\n- two\n- three"
	if _, _, err := s.translateText(context.Background(), src, "pt-BR"); err == nil || !strings.Contains(err.Error(), "structure") {
		t.Fatalf("want structure error, got %v", err)
	}
}

func TestTranslateInvalidUTF8(t *testing.T) {
	s := translateTestServer(t, &msgTextProvider{stop: "end_turn"})
	if _, _, err := s.translateText(context.Background(), "\xff\xfe", "pt-BR"); err == nil {
		t.Fatal("invalid utf8 must be rejected, not sent to the model")
	}
}

func TestPostTranslateHTTP(t *testing.T) {
	prov := &msgTextProvider{stop: "end_turn"}
	s := translateTestServer(t, prov)
	handler := http.HandlerFunc(s.postTranslate)

	// Valid request → 200 with the translation.
	body := `{"target":"pt-BR","text":"Confirmed SQL injection"}`
	req := httptest.NewRequest(http.MethodPost, "/api/translate", strings.NewReader(body))
	rec := httptest.NewRecorder()
	handler(rec, req)
	if rec.Code != 200 {
		t.Fatalf("status = %d body = %s", rec.Code, rec.Body.String())
	}
	var resp struct {
		Text       string `json:"text"`
		Cached     bool   `json:"cached"`
		Translated bool   `json:"translated"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &resp); err != nil {
		t.Fatal(err)
	}
	if resp.Text != "tradução fixa" || !resp.Translated {
		t.Fatalf("resp = %+v", resp)
	}

	// Oversized body → 400 (MaxBytesReader).
	big := `{"target":"pt-BR","text":"` + strings.Repeat("a", translateMaxChars+4096) + `"}`
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/translate", strings.NewReader(big)))
	if rec.Code != 400 {
		t.Fatalf("oversize status = %d", rec.Code)
	}

	// Bad locale → 400.
	rec = httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/translate", strings.NewReader(`{"target":"xx","text":"a"}`)))
	if rec.Code != 400 {
		t.Fatalf("bad-locale status = %d", rec.Code)
	}

	// No provider → 503 and the UI shows the original.
	s2 := translateTestServer(t, nil)
	rec = httptest.NewRecorder()
	http.HandlerFunc(s2.postTranslate).ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/translate", strings.NewReader(body)))
	if rec.Code != 503 {
		t.Fatalf("no-provider status = %d", rec.Code)
	}

	// Provider failure → 502, still terminal.
	s3 := translateTestServer(t, &msgTextProvider{fail: true})
	rec = httptest.NewRecorder()
	http.HandlerFunc(s3.postTranslate).ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/translate", strings.NewReader(body)))
	if rec.Code != 502 {
		t.Fatalf("provider-fail status = %d", rec.Code)
	}
}
