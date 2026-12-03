"""Recalcula os números de metricas_ratio_publica.md a partir do derivado público."""
import csv, math, statistics as st, os, sys
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ratio_minuta_derivada.csv')
R = list(csv.DictReader(open(p, encoding='utf-8')))
def pct(xs, q):
    xs = sorted(xs); i = (len(xs) - 1) * q; lo = int(i); return xs[lo] + (xs[min(lo + 1, len(xs) - 1)] - xs[lo]) * (i - lo)
def ic(xs):
    xs = sorted(xs); n = len(xs); k = 1.96 * math.sqrt(n) / 2
    return xs[max(1, math.floor((n + 1) / 2 - k)) - 1], xs[min(n, math.ceil((n + 1) / 2 + k)) - 1]
M = [r for r in R if r['chegou_a_minuta'] == '1']
print(f'conversas {len(R)} | com minuta {len(M)}')
for col in ('janela_ate_minuta_min', 'tempo_sem_pausas_min', 'turnos_usuario_ate_minuta'):
    x = [float(r[col]) for r in M]; a, b = ic(x)
    print(f'{col}: mediana {st.median(x):.1f} | P25 {pct(x,.25):.1f} | P75 {pct(x,.75):.1f} | IC95 {a:.1f}-{b:.1f} | max {max(x):.1f}')
