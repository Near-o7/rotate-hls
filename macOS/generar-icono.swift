// Dibuja el logo de Rotate HLS y exporta los PNG del icono de la app y de la extensión.
// Uso, desde la raíz del proyecto:  swift macOS/generar-icono.swift
import AppKit

func color(_ hex: UInt32, _ alpha: CGFloat = 1) -> CGColor {
    CGColor(srgbRed: CGFloat((hex >> 16) & 0xFF) / 255,
            green: CGFloat((hex >> 8) & 0xFF) / 255,
            blue: CGFloat(hex & 0xFF) / 255, alpha: alpha)
}

// Paleta «Océano».
let fondoArriba: UInt32 = 0xFFFFFF, fondoAbajo: UInt32 = 0xEAF2FB
let anilloInicio: UInt32 = 0x0A5BD8, anilloFinal: UInt32 = 0x38C8F5
let colorJuego: UInt32 = 0x0E2A4F

/// Dibuja el logo en un lienzo de 1024 × 1024 puntos (rejilla de iconos de macOS):
/// anillo de giro con flecha alrededor del botón de reproducir.
func dibujar(_ ctx: CGContext) {
    let space = CGColorSpace(name: CGColorSpace.sRGB)!
    // Los degradados se extienden para cubrir toda la zona recortada, sin huecos en las esquinas.
    let extender: CGGradientDrawingOptions = [.drawsBeforeStartLocation, .drawsAfterEndLocation]
    let centro = CGPoint(x: 512, y: 512)

    // Placa redondeada con sombra suave y filo interior.
    let placa = CGRect(x: 100, y: 100, width: 824, height: 824)
    let forma = CGPath(roundedRect: placa, cornerWidth: 186, cornerHeight: 186, transform: nil)
    ctx.saveGState()
    ctx.setShadow(offset: CGSize(width: 0, height: -12), blur: 28, color: color(0x000000, 0.3))
    ctx.addPath(forma)
    ctx.setFillColor(color(fondoAbajo))
    ctx.fillPath()
    ctx.restoreGState()

    ctx.saveGState()
    ctx.addPath(forma)
    ctx.clip()
    let fondo = CGGradient(colorsSpace: space, colors: [color(fondoArriba), color(fondoAbajo)] as CFArray, locations: nil)!
    ctx.drawLinearGradient(fondo, start: CGPoint(x: 512, y: 924), end: CGPoint(x: 512, y: 100), options: extender)
    ctx.restoreGState()

    ctx.addPath(CGPath(roundedRect: placa.insetBy(dx: 3, dy: 3), cornerWidth: 183, cornerHeight: 183, transform: nil))
    ctx.setStrokeColor(color(0x000000, 0.06))
    ctx.setLineWidth(6)
    ctx.strokePath()

    // Anillo abierto a la derecha; la punta continúa el giro en sentido horario.
    let radio: CGFloat = 260, grosor: CGFloat = 92
    let arco = CGMutablePath()
    arco.addArc(center: centro, radius: radio, startAngle: 40 * .pi / 180, endAngle: 320 * .pi / 180, clockwise: false)
    let anillo = arco.copy(strokingWithWidth: grosor, lineCap: .round, lineJoin: .round, miterLimit: 10)

    let ang: CGFloat = 40 * .pi / 180
    let base = CGPoint(x: centro.x + radio * cos(ang), y: centro.y + radio * sin(ang))
    let tangente = CGVector(dx: sin(ang), dy: -cos(ang))
    let normal = CGVector(dx: cos(ang), dy: sin(ang))
    let triangulo = CGMutablePath()
    triangulo.move(to: CGPoint(x: base.x + tangente.dx * 120, y: base.y + tangente.dy * 120))
    triangulo.addLine(to: CGPoint(x: base.x + normal.dx * 100, y: base.y + normal.dy * 100))
    triangulo.addLine(to: CGPoint(x: base.x - normal.dx * 100, y: base.y - normal.dy * 100))
    triangulo.closeSubpath()
    let punta = triangulo.copy(strokingWithWidth: 16, lineCap: .round, lineJoin: .round, miterLimit: 10).union(triangulo)

    // Anillo y punta comparten un único degradado que termina en la punta.
    ctx.saveGState()
    ctx.addPath(anillo.union(punta))
    ctx.clip()
    let giro = CGGradient(colorsSpace: space, colors: [color(anilloInicio), color(anilloFinal)] as CFArray, locations: nil)!
    ctx.drawLinearGradient(giro, start: CGPoint(x: 300, y: 260), end: CGPoint(x: 760, y: 760), options: extender)
    ctx.restoreGState()

    // Botón de reproducir con esquinas suaves.
    let juego = CGMutablePath()
    for i in 0..<3 {
        let a = CGFloat(i) * 120 * .pi / 180
        let q = CGPoint(x: 530 + 104 * cos(a), y: 512 + 104 * sin(a))
        i == 0 ? juego.move(to: q) : juego.addLine(to: q)
    }
    juego.closeSubpath()
    ctx.addPath(juego.copy(strokingWithWidth: 19, lineCap: .round, lineJoin: .round, miterLimit: 10).union(juego))
    ctx.setFillColor(color(colorJuego))
    ctx.fillPath()
}

func exportar(_ lado: Int, a ruta: String) throws {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: lado, pixelsHigh: lado,
                               bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                               colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    let ctx = NSGraphicsContext(bitmapImageRep: rep)!.cgContext
    ctx.clear(CGRect(x: 0, y: 0, width: lado, height: lado))
    ctx.interpolationQuality = .high
    ctx.scaleBy(x: CGFloat(lado) / 1024, y: CGFloat(lado) / 1024)
    dibujar(ctx)
    let datos = rep.representation(using: .png, properties: [:])!
    let url = URL(fileURLWithPath: ruta)
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    try datos.write(to: url)
}

let appIcon = "macOS/Assets.xcassets/AppIcon.appiconset"
var imagenes: [String] = []
for base in [16, 32, 128, 256, 512] {
    for escala in [1, 2] {
        let nombre = "icono-\(base)@\(escala)x.png"
        try exportar(base * escala, a: "\(appIcon)/\(nombre)")
        imagenes.append("""
            { "idiom" : "mac", "size" : "\(base)x\(base)", "scale" : "\(escala)x", "filename" : "\(nombre)" }
        """)
    }
}
try """
{
  "images" : [
\(imagenes.joined(separator: ",\n"))
  ],
  "info" : { "version" : 1, "author" : "xcode" }
}

""".write(toFile: "\(appIcon)/Contents.json", atomically: true, encoding: .utf8)
try """
{ "info" : { "version" : 1, "author" : "xcode" } }

""".write(toFile: "macOS/Assets.xcassets/Contents.json", atomically: true, encoding: .utf8)

for lado in [48, 96, 128, 256, 512] {
    try exportar(lado, a: "RotateHLS/images/icono-\(lado).png")
}
print("Iconos generados.")
