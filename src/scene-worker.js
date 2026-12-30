import { createRenderer } from "./scene-renderer"

let render
self.onmessage = ({ data }) => {
  if (data.canvas) {
    render = createRenderer(data.canvas)
    return
  }
  const label = render(data)
  self.postMessage({ label, epoch: data.epoch })
}
