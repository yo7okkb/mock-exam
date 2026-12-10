// PDF → 쪽마다 텍스트(<out>.txt)와 그림(<out>-p<n>.png).
//   pdfpages <pdf> <out>                 전부
//   pdfpages <pdf> <out> --text          텍스트만 (큰 교과서는 이걸 먼저)
//   pdfpages <pdf> <out> --pages 12-20   그 쪽만 그림으로 (텍스트는 전부)
//   --scale 1.6 (기본)
import PDFKit
import AppKit

var args = Array(CommandLine.arguments.dropFirst())
guard args.count >= 2 else { print("usage: pdfpages <pdf> <out> [--text] [--pages a-b] [--scale s]"); exit(2) }
let url = URL(fileURLWithPath: args[0]); let out = args[1]
var textOnly = false; var lo = 1; var hi = Int.max; var s: CGFloat = 1.6
var i = 2
while i < args.count {
  switch args[i] {
  case "--text": textOnly = true
  case "--pages":
    i += 1; let r = args[i].split(separator: "-").compactMap { Int($0) }
    lo = r.first ?? 1; hi = r.count > 1 ? r[1] : lo
  case "--scale": i += 1; s = CGFloat(Double(args[i]) ?? 1.6)
  default: break
  }
  i += 1
}
guard let doc = PDFDocument(url: url) else { print("PDF를 열 수 없음"); exit(1) }
var text = ""
for k in 0..<doc.pageCount {
  let p = doc.page(at: k)!
  text += "\n===== PAGE \(k+1) =====\n" + (p.string ?? "")
  if textOnly || k + 1 < lo || k + 1 > hi { continue }
  let b = p.bounds(for: .mediaBox)
  let img = NSImage(size: NSSize(width: b.width*s, height: b.height*s))
  img.lockFocus(); NSColor.white.set(); NSRect(x: 0, y: 0, width: b.width*s, height: b.height*s).fill()
  let ctx = NSGraphicsContext.current!.cgContext; ctx.scaleBy(x: s, y: s); p.draw(with: .mediaBox, to: ctx); img.unlockFocus()
  let rep = NSBitmapImageRep(data: img.tiffRepresentation!)!
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(out)-p\(k+1).png"))
}
try! text.write(toFile: "\(out).txt", atomically: true, encoding: .utf8)
print(doc.pageCount, "pages")
