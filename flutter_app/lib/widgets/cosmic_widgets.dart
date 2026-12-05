import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../mock_data.dart';
import '../state/app_controllers.dart';

class CelestialBackground extends StatefulWidget {
  final AppSettingsController settings;
  final Widget child;

  const CelestialBackground({
    super.key,
    required this.settings,
    required this.child,
  });

  @override
  State<CelestialBackground> createState() => _CelestialBackgroundState();
}

class _CelestialBackgroundState extends State<CelestialBackground>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 24),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final gradientColors = widget.settings.backgroundGradient;
    final preset = widget.settings.currentPreset;
    final accent = widget.settings.accentColor;

    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: gradientColors,
        ),
      ),
      child: Stack(
        children: [
          Positioned.fill(
            child: IgnorePointer(
              child: AnimatedBuilder(
                animation: _controller,
                builder: (context, _) {
                  return CustomPaint(
                    painter: _CelestialParticlePainter(
                      progress: _controller.value,
                      style: preset.particleStyle,
                      accentColor: accent,
                      isDarkMode: widget.settings.isDarkMode,
                    ),
                  );
                },
              ),
            ),
          ),
          Positioned.fill(child: widget.child),
        ],
      ),
    );
  }
}

class _ParticleSeed {
  final double x;
  final double y;
  final double size;
  final double speed;
  final double phase;

  const _ParticleSeed({
    required this.x,
    required this.y,
    required this.size,
    required this.speed,
    required this.phase,
  });
}

class _CelestialParticlePainter extends CustomPainter {
  final double progress;
  final ParticleStyle style;
  final Color accentColor;
  final bool isDarkMode;

  _CelestialParticlePainter({
    required this.progress,
    required this.style,
    required this.accentColor,
    required this.isDarkMode,
  });

  static final List<_ParticleSeed> _seeds = List.generate(55, (i) {
    final r = math.Random(i * 1973 + 42);
    return _ParticleSeed(
      x: r.nextDouble(),
      y: r.nextDouble(),
      size: 1.2 + r.nextDouble() * 3.0,
      speed: 0.35 + r.nextDouble() * 0.9,
      phase: r.nextDouble() * math.pi * 2,
    );
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (style == ParticleStyle.aurora) {
      _paintAuroraWaves(canvas, size);
    }

    for (final p in _seeds) {
      final t = progress * math.pi * 2;
      final driftY = ((p.y + progress * p.speed * 0.45) % 1.0) * size.height;
      final driftX =
          ((p.x + math.sin(t + p.phase) * 0.03) % 1.0) * size.width;
      final twinkle = 0.35 + 0.65 * (0.5 + 0.5 * math.sin(t * 2 + p.phase));

      switch (style) {
        case ParticleStyle.stars:
          final starColor = isDarkMode
              ? Colors.white.withValues(alpha: twinkle * 0.85)
              : accentColor.withValues(alpha: twinkle * 0.45);
          canvas.drawCircle(
            Offset(driftX, driftY),
            p.size * 0.7,
            Paint()..color = starColor,
          );
        case ParticleStyle.goldenDust:
          final dustY =
              ((1.0 - p.y - progress * p.speed * 0.35) % 1.0 + 1.0) %
                  1.0 *
                  size.height;
          canvas.drawCircle(
            Offset(driftX, dustY),
            p.size * 0.95,
            Paint()
              ..color = accentColor.withValues(alpha: twinkle * 0.65)
              ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 1.8),
          );
        case ParticleStyle.petals:
          final petalPaint = Paint()
            ..color = (isDarkMode ? const Color(0xFFF3B8C2) : accentColor)
                .withValues(alpha: twinkle * 0.45);
          canvas.save();
          canvas.translate(driftX, driftY);
          canvas.rotate(t * 0.5 + p.phase);
          canvas.drawOval(
            Rect.fromCenter(
              center: Offset.zero,
              width: p.size * 3.0,
              height: p.size * 1.6,
            ),
            petalPaint,
          );
          canvas.restore();
        case ParticleStyle.aurora:
          canvas.drawCircle(
            Offset(driftX, driftY),
            p.size * 0.75,
            Paint()..color = accentColor.withValues(alpha: twinkle * 0.32),
          );
      }
    }
  }

  void _paintAuroraWaves(Canvas canvas, Size size) {
    final t = progress * math.pi * 2;
    for (int wave = 0; wave < 3; wave++) {
      final path = Path();
      final baseY = size.height * (0.22 + wave * 0.24);
      path.moveTo(0, baseY);
      for (double x = 0; x <= size.width; x += 24) {
        final y = baseY +
            math.sin((x / size.width) * math.pi * 2 + t + wave * 1.4) * 34;
        path.lineTo(x, y);
      }
      path.lineTo(size.width, size.height);
      path.lineTo(0, size.height);
      path.close();

      final paint = Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            accentColor.withValues(alpha: isDarkMode ? 0.14 : 0.10),
            Colors.transparent,
          ],
        ).createShader(Rect.fromLTWH(0, baseY - 40, size.width, 220));
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _CelestialParticlePainter oldDelegate) =>
      oldDelegate.progress != progress ||
      oldDelegate.style != style ||
      oldDelegate.accentColor != accentColor ||
      oldDelegate.isDarkMode != isDarkMode;
}

class AnimatedZodiacWheel3D extends StatefulWidget {
  final Color accentColor;
  final bool isDarkMode;
  final double size;

  const AnimatedZodiacWheel3D({
    super.key,
    required this.accentColor,
    required this.isDarkMode,
    this.size = 220,
  });

  @override
  State<AnimatedZodiacWheel3D> createState() => _AnimatedZodiacWheel3DState();
}

class _AnimatedZodiacWheel3DState extends State<AnimatedZodiacWheel3D>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 26),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, _) {
        final angle = _controller.value * math.pi * 2;
        final tiltX = math.sin(angle) * 0.22;
        final tiltY = math.cos(angle) * 0.22;
        return Transform(
          alignment: Alignment.center,
          transform: Matrix4.identity()
            ..setEntry(3, 2, 0.0014)
            ..rotateX(tiltX)
            ..rotateY(tiltY),
          child: Transform.rotate(
            angle: angle,
            child: SizedBox(
              width: widget.size,
              height: widget.size,
              child: CustomPaint(
                painter: _ZodiacWheelPainter(
                  accentColor: widget.accentColor,
                  isDarkMode: widget.isDarkMode,
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _ZodiacWheelPainter extends CustomPainter {
  final Color accentColor;
  final bool isDarkMode;

  const _ZodiacWheelPainter({
    required this.accentColor,
    required this.isDarkMode,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width / 2 - 6;
    final ringPaint = Paint()
      ..color = accentColor.withValues(alpha: 0.78)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6;
    final subtlePaint = Paint()
      ..color = accentColor.withValues(alpha: 0.35)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.0;

    canvas.drawCircle(center, radius, ringPaint);
    canvas.drawCircle(center, radius * 0.72, ringPaint);
    canvas.drawCircle(center, radius * 0.38, subtlePaint);

    for (int i = 0; i < 12; i++) {
      final theta = (i * 30.0) * math.pi / 180.0;
      canvas.drawLine(
        Offset(
          center.dx + math.cos(theta) * (radius * 0.38),
          center.dy + math.sin(theta) * (radius * 0.38),
        ),
        Offset(
          center.dx + math.cos(theta) * radius,
          center.dy + math.sin(theta) * radius,
        ),
        subtlePaint,
      );
      final glyphAngle = ((i * 30.0) + 15.0) * math.pi / 180.0;
      final glyphPos = Offset(
        center.dx + math.cos(glyphAngle) * (radius * 0.85),
        center.dy + math.sin(glyphAngle) * (radius * 0.85),
      );
      final tp = TextPainter(
        text: TextSpan(
          text: kZodiacSigns[i].symbol,
          style: TextStyle(
            fontSize: size.width * 0.075,
            color: isDarkMode ? Colors.white : const Color(0xFF1E1A2B),
            fontWeight: FontWeight.w500,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      tp.paint(canvas, glyphPos - Offset(tp.width / 2, tp.height / 2));
    }
  }

  @override
  bool shouldRepaint(covariant _ZodiacWheelPainter oldDelegate) =>
      oldDelegate.accentColor != accentColor ||
      oldDelegate.isDarkMode != isDarkMode;
}

class KundliChartPainter extends CustomPainter {
  final Color accentColor;
  final bool isDarkMode;
  final List<String> houseLabels;

  const KundliChartPainter({
    required this.accentColor,
    required this.isDarkMode,
    required this.houseLabels,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final linePaint = Paint()
      ..color = accentColor.withValues(alpha: 0.78)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4;

    canvas.drawRect(Rect.fromLTWH(0, 0, w, h), linePaint);
    canvas.drawLine(Offset.zero, Offset(w, h), linePaint);
    canvas.drawLine(Offset(w, 0), Offset(0, h), linePaint);

    final diamond = Path()
      ..moveTo(w / 2, 0)
      ..lineTo(w, h / 2)
      ..lineTo(w / 2, h)
      ..lineTo(0, h / 2)
      ..close();
    canvas.drawPath(diamond, linePaint);

    final houseCenters = <Offset>[
      Offset(w * 0.50, h * 0.23),
      Offset(w * 0.25, h * 0.12),
      Offset(w * 0.12, h * 0.25),
      Offset(w * 0.25, h * 0.50),
      Offset(w * 0.12, h * 0.75),
      Offset(w * 0.25, h * 0.88),
      Offset(w * 0.50, h * 0.77),
      Offset(w * 0.75, h * 0.88),
      Offset(w * 0.88, h * 0.75),
      Offset(w * 0.75, h * 0.50),
      Offset(w * 0.88, h * 0.25),
      Offset(w * 0.75, h * 0.12),
    ];

    for (int i = 0; i < houseCenters.length; i++) {
      final label = i < houseLabels.length ? houseLabels[i] : '${i + 1}';
      final tp = TextPainter(
        text: TextSpan(
          text: label,
          style: TextStyle(
            fontSize: 10.5,
            fontWeight: i == 0 ? FontWeight.bold : FontWeight.w500,
            color: isDarkMode ? Colors.white : const Color(0xFF1F1C2C),
          ),
        ),
        textAlign: TextAlign.center,
        textDirection: TextDirection.ltr,
      )..layout(maxWidth: w * 0.24);
      tp.paint(canvas, houseCenters[i] - Offset(tp.width / 2, tp.height / 2));
    }
  }

  @override
  bool shouldRepaint(covariant KundliChartPainter oldDelegate) =>
      oldDelegate.accentColor != accentColor ||
      oldDelegate.isDarkMode != isDarkMode ||
      oldDelegate.houseLabels != houseLabels;
}

class FlippableZodiacCard extends StatelessWidget {
  final ZodiacSign sign;
  final bool isFlipped;
  final bool isSelected;
  final Color accentColor;
  final VoidCallback onFlip;
  final VoidCallback onOpenDetail;

  const FlippableZodiacCard({
    super.key,
    required this.sign,
    required this.isFlipped,
    required this.isSelected,
    required this.accentColor,
    required this.onFlip,
    required this.onOpenDetail,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return GestureDetector(
      onTap: onFlip,
      child: TweenAnimationBuilder<double>(
        tween: Tween<double>(begin: 0, end: isFlipped ? math.pi : 0),
        duration: const Duration(milliseconds: 420),
        curve: Curves.easeOutBack,
        builder: (context, angle, _) {
          final isBack = angle > math.pi / 2;
          return Transform(
            alignment: Alignment.center,
            transform: Matrix4.identity()
              ..setEntry(3, 2, 0.0012)
              ..rotateY(angle),
            child: Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: theme.cardTheme.color,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: isSelected
                      ? accentColor
                      : accentColor.withValues(alpha: 0.22),
                  width: isSelected ? 1.8 : 1.0,
                ),
              ),
              child: isBack
                  ? Transform(
                      alignment: Alignment.center,
                      transform: Matrix4.identity()..rotateY(math.pi),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text('${sign.symbol} ${sign.name}',
                                  style: theme.textTheme.titleSmall
                                      ?.copyWith(fontWeight: FontWeight.w700)),
                              Text(sign.element,
                                  style: theme.textTheme.labelSmall),
                            ],
                          ),
                          Text(sign.shortTrait,
                              maxLines: 3,
                              overflow: TextOverflow.ellipsis,
                              style: theme.textTheme.bodySmall),
                          Align(
                            alignment: Alignment.centerRight,
                            child: TextButton(
                              onPressed: onOpenDetail,
                              child: const Text('Full Reading'),
                            ),
                          ),
                        ],
                      ),
                    )
                  : Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Hero(
                          tag: 'zodiac-${sign.id}',
                          child: Material(
                            color: Colors.transparent,
                            child: Text(sign.symbol,
                                style: TextStyle(
                                    fontSize: 34, color: accentColor)),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(sign.name,
                            style: theme.textTheme.titleMedium
                                ?.copyWith(fontWeight: FontWeight.w700)),
                        const SizedBox(height: 2),
                        Text(sign.dateRange, style: theme.textTheme.bodySmall),
                      ],
                    ),
            ),
          );
        },
      ),
    );
  }
}

class ZodiacDetailScreen extends StatelessWidget {
  final ZodiacSign sign;
  final AppSettingsController settings;

  const ZodiacDetailScreen({
    super.key,
    required this.sign,
    required this.settings,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = settings.accentColor;

    return Scaffold(
      appBar: AppBar(title: Text(sign.name), backgroundColor: Colors.transparent),
      body: CelestialBackground(
        settings: settings,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 40),
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(22),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Hero(
                          tag: 'zodiac-${sign.id}',
                          child: Material(
                            color: Colors.transparent,
                            child: Text(sign.symbol,
                                style: TextStyle(
                                    fontSize: 42, color: accent)),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(sign.name,
                                style: theme.textTheme.headlineMedium
                                    ?.copyWith(fontWeight: FontWeight.w700)),
                            Text('${sign.dateRange} · ${sign.element}',
                                style: theme.textTheme.bodySmall),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 18),
                    Text("Today's Guidance",
                        style: theme.textTheme.titleSmall?.copyWith(
                            color: accent, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 6),
                    Text(sign.todayHoroscope, style: theme.textTheme.bodyLarge),
                    const SizedBox(height: 16),
                    Text('Lucky Number: ${sign.luckyNumber} · Color: ${sign.luckyColor}',
                        style: theme.textTheme.bodySmall),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
