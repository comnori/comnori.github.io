// Queue locally before the asynchronous Google tag is ready. No user input or DOM text is sent.
export async function reportVitals(id) {
  window.dataLayer ??= []
  function gtag() {
    window.dataLayer.push(arguments)
  }
  gtag("js", new Date())
  gtag("config", id)
  const tag = document.createElement("script")
  tag.async = true
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id)
  document.head.append(tag)

  const { onCLS, onINP, onLCP } = await import("web-vitals")
  function report({ name, id, value, delta, rating }) {
    gtag("event", name, {
      value: Math.round(name === "CLS" ? delta * 1000 : delta),
      metric_id: id,
      metric_value: value,
      metric_rating: rating,
      non_interaction: true,
    })
  }
  onCLS(report)
  onINP(report)
  onLCP(report)
}
