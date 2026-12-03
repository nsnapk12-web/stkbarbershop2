'use client';

import { useEffect, useRef } from 'react';
import type { Gpu } from 'vgpu';

export function BarberPole() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !('gpu' in navigator)) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const touch = matchMedia('(pointer: coarse)');
    const booking = document.querySelector('dialog');
    const controller = new AbortController();
    let gpu: Gpu | undefined;
    let visible = false;
    let started = false;
    let failed = false;
    let frameId = 0;
    let render: ((now: number) => void) | undefined;
    let previousTime = 0;
    let elapsed = 0;
    let pointerX = 0;
    let tilt = 0;

    function stop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
      previousTime = 0;
    }
    function fallback() {
      failed = true;
      stop();
      canvas!.removeAttribute('data-ready');
      gpu?.dispose();
      gpu = undefined;
    }
    function tick(now: number) {
      if (previousTime === 0 || now - previousTime >= 1000 / (touch.matches ? 24 : 30)) {
        elapsed += previousTime ? Math.min(now - previousTime, 100) / 1000 : 0;
        previousTime = now;
        try { render?.(elapsed); } catch { fallback(); return; }
      }
      frameId = requestAnimationFrame(tick);
    }
    function refresh() {
      if (failed || controller.signal.aborted) return;
      if (motion.matches || !visible || document.hidden || booking?.open) {
        stop();
        if (motion.matches) canvas!.removeAttribute('data-ready');
        return;
      }
      if (!started) {
        started = true;
        void initialize().catch(fallback);
      } else if (render && !frameId) frameId = requestAnimationFrame(tick);
    }
    async function initialize() {
      const [vgpu, { prepareShader }, response] = await Promise.all([
        import('vgpu'), import('@vgpu/wgsl/prepare'),
        fetch('/barber-pole.wgsl', { signal: controller.signal }),
      ]);
      if (!response.ok) throw new Error('Shader unavailable');
      const shader = prepareShader(await response.text());
      if (controller.signal.aborted) return;
      const context = await vgpu.init();
      if (controller.signal.aborted) { context.dispose(); return; }
      gpu = context;
      const dpr: readonly [number, number] = touch.matches ? [1, 2] : [1, 1.5];
      const surface = vgpu.surface(context, canvas!, { dpr, alphaMode: 'premultiplied' });
      const studio = { aspect: 1.6, turn: 0, light: 0, pitch: .19 };
      const pole = vgpu.effect(context, shader, { set: { studio } });
      await pole.compile(surface);
      if (controller.signal.aborted) return;
      context.lost.then(() => { if (!controller.signal.aborted) fallback(); });
      render = seconds => {
        tilt += (pointerX - tilt) * .09;
        studio.aspect = canvas!.clientWidth / Math.max(1, canvas!.clientHeight);
        studio.turn = seconds * .25;
        studio.light = Math.sin(seconds * .35) * .09 + tilt * .24;
        studio.pitch = .19 + Math.sin(seconds * .36) * .055 + tilt * .07;
        pole.set({ studio });
        vgpu.frame(context, frame => frame.pass(surface, pole));
        canvas!.setAttribute('data-ready', '');
      };
      refresh();
    }
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') pointerX = event.offsetX / Math.max(1, canvas.clientWidth) * 2 - 1;
    };
    const resetPointer = () => { pointerX = 0; };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
    observer.observe(canvas);
    const bookingObserver = new MutationObserver(refresh);
    if (booking) bookingObserver.observe(booking, { attributes: true, attributeFilter: ["open"] });
    motion.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    canvas.addEventListener('pointermove', onPointer);
    canvas.addEventListener('pointerleave', resetPointer);
    return () => {
      controller.abort();
      stop();
      observer.disconnect();
      bookingObserver.disconnect();
      motion.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
      canvas.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('pointerleave', resetPointer);
      canvas.removeAttribute('data-ready');
      gpu?.dispose();
    };
  }, []);

  return <div className="barber-pole" role="img" aria-label="Stâlp de frizerie STK cu spirală cobalt și capete cromate">
    <canvas ref={canvasRef} aria-hidden="true" />
  </div>;
}

