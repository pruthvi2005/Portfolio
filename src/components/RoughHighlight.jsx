import { useEffect, useRef } from 'react';
import { annotate } from 'rough-notation';

/**
 * Hand-drawn Rough Notation accent matching the editorial style of the reference.
 */
export function RoughHighlight({
  children,
  type = 'underline',
  color,
  strokeWidth = 2,
  iterations = 2,
  multiline = true,
  padding = 2,
  delay = 250,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let annotation;
    let timer;

    const getAccentColor = () => {
      if (color) return color;
      const styles = getComputedStyle(document.documentElement);
      return type === 'highlight'
        ? styles.getPropertyValue('--accent-mark').trim() || 'rgba(255, 122, 92, 0.3)'
        : styles.getPropertyValue('--accent').trim() || '#ff7a5c';
    };

    const draw = () => {
      if (annotation) annotation.remove();
      annotation = annotate(el, {
        type,
        color: getAccentColor(),
        strokeWidth,
        iterations,
        multiline,
        padding,
        animationDuration: 650,
      });
      timer = setTimeout(() => {
        annotation?.show();
      }, delay);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          draw();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    // Re-tint on theme change
    const mutObserver = new MutationObserver(() => {
      if (annotation) {
        annotation.color = getAccentColor();
      }
    });
    mutObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      mutObserver.disconnect();
      annotation?.remove();
    };
  }, [type, color, strokeWidth, iterations, multiline, padding, delay]);

  return (
    <span ref={ref} style={{ display: 'inline' }}>
      {children}
    </span>
  );
}
