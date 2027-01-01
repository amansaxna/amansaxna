// Bake the supplied transparent poses into a small atlas for the browser and GIF renderer.
import Foundation
import CoreGraphics
import ImageIO

var poses = [[Int]]()
for name in ["avatar-sprite-standing","avatar-walk-left","avatar-walk-right"] {
    let url = URL(fileURLWithPath:"assets/\(name).png")
    let input = CGImageSourceCreateImageAtIndex(CGImageSourceCreateWithURL(url as CFURL,nil)!,0,nil)!
    func bitmap(_ w:Int,_ h:Int) -> CGContext {
        CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:w*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
    }
    let w = input.width, h = input.height, src = bitmap(w,h)
    src.draw(input,in:CGRect(x:0,y:0,width:w,height:h))
    let bytes = src.data!.assumingMemoryBound(to:UInt8.self)
    var x1=w,y1=h,x2=0,y2=0
    for i in 0..<(w*h) where bytes[4*i+3] > 170 {
        x1=min(x1,i%w); x2=max(x2,i%w); y1=min(y1,i/w); y2=max(y2,i/w)
    }
    let ctx = bitmap(72,108)
    let scale = 108.0/Double(y2-y1+1)
    ctx.interpolationQuality = .high
    ctx.draw(input,in:CGRect(x:36-Double(x1+x2)*scale/2,y:Double(y2+1-h)*scale,width:Double(w)*scale,height:Double(h)*scale))
    let data = ctx.data!.assumingMemoryBound(to:UInt8.self)
    var pixels = [Int]()
    for i in stride(from:0,to:72*108*4,by:4) {
        let a=Int(data[i+3])
        func c(_ j:Int)->Int { min(255,Int(data[i+j])*255/max(1,a)) }
        pixels.append(a<113 ? -1 : (c(0)<<16 | c(1)<<8 | c(2)))
    }
    print(name,x1,y1,x2,y2)
    poses.append(pixels)
}
let json = try JSONSerialization.data(withJSONObject:poses)
try ("globalThis.poses = "+String(data:json,encoding:.utf8)!+";\n").write(toFile:"assets/poses.js",atomically:true,encoding:.utf8)
