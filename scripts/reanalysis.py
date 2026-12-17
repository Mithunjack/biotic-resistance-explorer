"""Two small calculations behind our reading of the papers.

1. Leprieur 2008: how strong could the relationship be, given rs and n?
2. Gu 2014: which order of species numbers fits the reported regression?

Usage: python scripts/reanalysis.py
"""

import math


def spearman_interval(rs, n):
    """Approximate 95% confidence interval (Fisher z, with the 1.06 factor of Fieller et al. 1957)."""
    z = math.atanh(rs)
    half = 1.96 * math.sqrt(1.06 / (n - 3))
    return math.tanh(z - half), math.tanh(z + half)


def slope_and_r2(x, y):
    mean_x, mean_y = sum(x) / len(x), sum(y) / len(y)
    sxy = sum((a - mean_x) * (b - mean_y) for a, b in zip(x, y))
    sxx = sum((a - mean_x) ** 2 for a in x)
    syy = sum((b - mean_y) ** 2 for b in y)
    return sxy / sxx, sxy**2 / (sxx * syy)


def main():
    # Leprieur 2008, Table 1
    low, high = spearman_interval(-0.034, 597)
    print(f"Leprieur: rs = -0.034, approximate 95% interval {low:.2f} to {high:.2f}")

    # Gu 2014, page 5 (mean catch in kg) and page 6 (species numbers).
    # Sites: Meihua, Huazhou, Shaoguan, Huizhou, Zhaoqing.
    tilapia = [28.93, 8.26, 2.21, 4.68, 4.08]
    total = [51.50, 40.50, 72.48, 192.77, 325.93]
    species = [59, 51, 48, 32, 25]
    log_ratio = [math.log(t / a) for t, a in zip(tilapia, total)]
    for name, order in (("as printed", species), ("reversed", species[::-1])):
        slope, r2 = slope_and_r2(order, log_ratio)
        print(f"Gu: species {name}: slope {slope:+.3f}, R2 {r2:.3f} (paper: negative, 0.988)")


if __name__ == "__main__":
    main()
