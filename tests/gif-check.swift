import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let root = FileManager.default.currentDirectoryPath
let gifPath = CommandLine.arguments.dropFirst().first ?? "assets/night-shift-gameplay.gif"
let pngPath = CommandLine.arguments.dropFirst(2).first ?? "assets/night-shift-gameplay.png"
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
precondition(count >= 200 && count <= 450, "Expected 200–450 animation frames, got \(count)")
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
precondition((25...45).contains(duration), "Expected 25–45 seconds, got \(duration)")
for index in [0, count/3, count*2/3, count-1] {
    guard let frame = CGImageSourceCreateImageAtIndex(gif, index, nil) else { fatalError("Cannot decode frame \(index)") }
    precondition(frame.width == 960 && frame.height == 320, "Frame \(index) is \(frame.width)×\(frame.height), expected 960×320")
}
let png = source(pngPath)
guard let still = CGImageSourceCreateImageAtIndex(png, 0, nil) else { fatalError("Cannot decode fallback PNG") }
precondition(still.width == 960 && still.height == 320, "Fallback is \(still.width)×\(still.height), expected 960×320")
let review = URL(fileURLWithPath: root + "/.review")
try FileManager.default.createDirectory(at: review, withIntermediateDirectories: true)
func rgb(_ image:CGImage) -> [UInt8] {
    let ctx = CGContext(data:nil,width:960,height:320,bitsPerComponent:8,bytesPerRow:3840,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.draw(image,in:CGRect(x:0,y:0,width:960,height:320))
    return Array(UnsafeBufferPointer(start:ctx.data!.assumingMemoryBound(to:UInt8.self),count:960*320*4))
}
let reference = rgb(still)
for (n,index) in [0, count/3, count*2/3, count-1, 23, 60, 129, 246, 291].enumerated() {
    let frame = CGImageSourceCreateImageAtIndex(gif, index, nil)!
    let bytes=rgb(frame)
    if index==0 || index==count-1 {
        let error=zip(reference,bytes).reduce(0) { $0 + abs(Int($1.0)-Int($1.1)) }
        precondition(Double(error)/Double(bytes.count)<8, "Decoded image differs from original")
    }
    let bottom = stride(from:960*180*4,to:bytes.count,by:4).filter { bytes[$0]>155 }
    precondition(bottom.count>300,"Missing lower scene at frame \(index)")
    let out = review.appendingPathComponent("story-frame-\(n).png")
    let destination = CGImageDestinationCreateWithURL(out as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(destination, frame, nil)
    precondition(CGImageDestinationFinalize(destination), "Could not extract review frame")
}
let fileSize = (try FileManager.default.attributesOfItem(atPath: root + "/" + gifPath)[.size] as? NSNumber)?.intValue ?? 0
precondition(fileSize <= 8 * 1024 * 1024, "GIF exceeds 8 MiB (\(fileSize) bytes)")
print("Verified \(count) GIF frames, \(String(format: "%.1f",duration)) seconds, infinite loop, 960×320 GIF/PNG, \(fileSize) bytes. Extracted nine frames to .review/.")
