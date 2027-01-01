import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let root = FileManager.default.currentDirectoryPath
let gifPath = CommandLine.arguments.dropFirst().first ?? "assets/workday.gif"
let pngPath = CommandLine.arguments.dropFirst(2).first ?? "assets/workday.png"
func source(_ path: String) -> CGImageSource {
    let url = URL(fileURLWithPath: root + "/" + path)
    guard let result = CGImageSourceCreateWithURL(url as CFURL, nil) else { fatalError("Cannot read \(path)") }
    return result
}
func number(_ dict: NSDictionary, _ key: CFString) -> Double {
    (dict[key] as? NSNumber)?.doubleValue ?? 0
}

let gif = source(gifPath)
let count = CGImageSourceGetCount(gif)
precondition(count == 560, "Expected 560 animation frames, got \(count)")
let props = CGImageSourceCopyProperties(gif, nil)! as NSDictionary
let gifProps = props[kCGImagePropertyGIFDictionary] as? NSDictionary ?? NSDictionary()
precondition((gifProps[kCGImagePropertyGIFLoopCount] as? NSNumber)?.intValue == 0, "GIF must loop forever")
var duration = 0.0
for i in 0..<count {
    guard let copied = CGImageSourceCopyPropertiesAtIndex(gif, i, nil) else { fatalError("Missing frame \(i) properties") }
    let frameProps = copied as NSDictionary
    let d = frameProps[kCGImagePropertyGIFDictionary] as? NSDictionary ?? NSDictionary()
    duration += max(number(d, kCGImagePropertyGIFUnclampedDelayTime), number(d, kCGImagePropertyGIFDelayTime))
}
precondition(abs(duration - 56) < 0.2, "Expected 56 seconds, got \(duration)")
for index in [0, 140, 280, 420, 559] {
    guard let frame = CGImageSourceCreateImageAtIndex(gif, index, nil) else { fatalError("Cannot decode frame \(index)") }
    precondition(frame.width == 960 && frame.height == 320, "Frame \(index) is \(frame.width)×\(frame.height), expected 960×320")
}
let png = source(pngPath)
guard let still = CGImageSourceCreateImageAtIndex(png, 0, nil) else { fatalError("Cannot decode fallback PNG") }
precondition(still.width == 960 && still.height == 320, "Fallback is \(still.width)×\(still.height), expected 960×320")
let review = URL(fileURLWithPath: root + "/.review")
try FileManager.default.createDirectory(at: review, withIntermediateDirectories: true)
for (n, index) in [0, 80, 160, 240, 320, 400, 559].enumerated() {
    guard let frame = CGImageSourceCreateImageAtIndex(gif, index, nil) else { fatalError("Cannot extract frame \(index)") }
    let out = review.appendingPathComponent("day-\(n).png")
    let destination = CGImageDestinationCreateWithURL(out as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(destination, frame, nil)
    precondition(CGImageDestinationFinalize(destination), "Could not extract frame \(index)")
}
let fileSize = (try FileManager.default.attributesOfItem(atPath: root + "/" + gifPath)[.size] as? NSNumber)?.intValue ?? 0
precondition(fileSize <= 8 * 1024 * 1024, "GIF exceeds 8 MiB (\(fileSize) bytes)")
print("Verified \(count) GIF frames, 56 seconds, infinite loop, 960×320 GIF/PNG, \(fileSize) bytes. Extracted seven frames to .review/.")
