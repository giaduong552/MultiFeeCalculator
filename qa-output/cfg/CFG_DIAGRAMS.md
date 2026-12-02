# SƠ ĐỒ ĐỒ THỊ DÒNG ĐIỀU KHIỂN (CONTROL FLOW GRAPHS — MERMAID)

Tài liệu này chứa sơ đồ CFG chi tiết (theo quy ước tách điều kiện nguyên tử ngắn mạch — Short-Circuit Expanded CFG) cho các hàm trọng tâm của hai module `cinema` và `shipping`.

---

## 1. Module `cinema`

### CFG-CIN-01: `validateSeat(seat)` (`sidepanel/modules/cinema/validation.js:18-29`)
- $N = 7, E = 9 \implies V(G) = E - N + 2 = 4$

```mermaid
flowchart TD
    N1["N1 (L19a): typeof seat !== 'string'"]
    N2["N2 (L19b): seat.trim() === ''"]
    N3["N3 (L20): return { valid: false, SEAT_REQUIRED }"]
    N4["N4 (L23-24): key = seat.trim(); !hasOwnProperty(SEAT_NAMES, key)"]
    N5["N5 (L25): return { valid: false, SEAT_INVALID }"]
    N6["N6 (L28): return { valid: true, message: '' }"]
    EXIT(["EXIT"])

    N1 -- "True" --> N3
    N1 -- "False" --> N2
    N2 -- "True" --> N3
    N2 -- "False" --> N4
    N4 -- "True" --> N5
    N4 -- "False" --> N6
    N3 --> EXIT
    N5 --> EXIT
    N6 --> EXIT
```

### CFG-CIN-02: `validateTicketQuantity(rawQty)` (`sidepanel/modules/cinema/validation.js:36-68`)
- $N = 17, E = 25 \implies V(G) = E - N + 2 = 10$

```mermaid
flowchart TD
    Q1["Q1 (L37a): rawQty === undefined"]
    Q2["Q2 (L37b): rawQty === null"]
    Q3["Q3 (L38): return QTY_REQUIRED"]
    Q4["Q4 (L41-42): str = String(rawQty).trim(); str === ''"]
    Q5["Q5 (L43): return QTY_REQUIRED"]
    Q6["Q6 (L46a): str.includes('.')"]
    Q7["Q7 (L46b): str.includes(',')"]
    Q8["Q8 (L47): return QTY_INTEGER"]
    Q9["Q9 (L50): !/^[+-]?\\d+$/.test(str)"]
    Q10["Q10 (L51): return QTY_INVALID"]
    Q11["Q11 (L54-55): qty = Number(str); !Number.isSafeInteger(qty)"]
    Q12["Q12 (L56): return QTY_INVALID"]
    Q13["Q13 (L59): qty < MIN_QTY (1)"]
    Q14["Q14 (L60): return QTY_MIN"]
    Q15["Q15 (L63): qty > MAX_QTY (10)"]
    Q16["Q16 (L64): return QTY_MAX"]
    Q17["Q17 (L67): return { valid: true, value: qty }"]

    Q1 -- "T" --> Q3
    Q1 -- "F" --> Q2
    Q2 -- "T" --> Q3
    Q2 -- "F" --> Q4
    Q4 -- "T" --> Q5
    Q4 -- "F" --> Q6
    Q6 -- "T" --> Q8
    Q6 -- "F" --> Q7
    Q7 -- "T" --> Q8
    Q7 -- "F" --> Q9
    Q9 -- "T" --> Q10
    Q9 -- "F" --> Q11
    Q11 -- "T" --> Q12
    Q11 -- "F" --> Q13
    Q13 -- "T" --> Q14
    Q13 -- "F" --> Q15
    Q15 -- "T" --> Q16
    Q15 -- "F" --> Q17
```

### CFG-CIN-03: `validateDiscountCode(rawCode, currentSubTotal)` (`sidepanel/modules/cinema/discount.js:19-87`)
- $N = 21, E = 31 \implies V(G) = E - N + 2 = 12$ (có 2 đường cơ sở bất khả thi với hằng số `DISCOUNTS` hiện hữu)

```mermaid
flowchart TD
    D1["D1 (L20a): rawCode === null"]
    D2["D2 (L20b): rawCode === undefined"]
    D3["D3 (L21): return { valid: true, isEmpty: true }"]
    D4["D4 (L24-25): code = trim().toUpperCase(); code === ''"]
    D5["D5 (L26): return { valid: true, isEmpty: true }"]
    D6["D6 (L29): !hasOwnProperty(DISCOUNTS, code)"]
    D7["D7 (L30-36): return DISCOUNT_INVALID"]
    D8["D8 (L41a): typeof currentSubTotal === 'number'"]
    D9["D9 (L41b): !Number.isNaN(currentSubTotal)"]
    D10["D10 (L42): safeSubTotal = Math.max(0, currentSubTotal)"]
    D11["D11 (L43): safeSubTotal = 0"]
    D12["D12 (L45): discountRule.type === 'fixed'"]
    D13["D13 (L46): safeSubTotal < discountRule.minOrder"]
    D14["D14 (L47-53): return DISCOUNT_NOT_ELIGIBLE"]
    D15["D15 (L56-62): return DISCOUNT_SUCCESS (fixed)"]
    D16["D16 (L65): discountRule.type === 'percent'"]
    D17["D17 (L66-67a): calcDiscount = round(...); discountRule.max"]
    D18["D18 (L67b): calcDiscount > discountRule.max"]
    D19["D19 (L68): calcDiscount = discountRule.max"]
    D20["D20 (L71-77): return DISCOUNT_SUCCESS (percent)"]
    D21["D21 (L80-86): return DISCOUNT_INVALID [INFEASIBLE]"]

    D1 -- "T" --> D3
    D1 -- "F" --> D2
    D2 -- "T" --> D3
    D2 -- "F" --> D4
    D4 -- "T" --> D5
    D4 -- "F" --> D6
    D6 -- "T" --> D7
    D6 -- "F" --> D8
    D8 -- "T" --> D9
    D8 -- "F" --> D11
    D9 -- "T" --> D10
    D9 -- "F" --> D11
    D10 --> D12
    D11 --> D12
    D12 -- "T" --> D13
    D13 -- "T" --> D14
    D13 -- "F" --> D15
    D12 -- "F" --> D16
    D16 -- "T" --> D17
    D16 -- "F (Infeasible)" --> D21
    D17 -- "T" --> D18
    D17 -- "F (Infeasible)" --> D20
    D18 -- "T" --> D19
    D18 -- "F" --> D20
    D19 --> D20
```

### CFG-CIN-04: `calculateStudentDiscount(isStudent, baseFee, seat)` (`sidepanel/modules/cinema/calculator.js:50-53`)
- $N = 6, E = 7 \implies V(G) = 3$

```mermaid
flowchart TD
    S1["S1 (L51): seat === 'seat_sweetbox'"]
    S2["S2 (L51): return 0"]
    S3["S3 (L52): isStudent ?"]
    S4["S4 (L52): return Math.round(baseFee * 0.2)"]
    S5["S5 (L52): return 0"]
    EXIT(["EXIT"])

    S1 -- "True" --> S2
    S1 -- "False" --> S3
    S3 -- "True" --> S4
    S3 -- "False" --> S5
    S2 --> EXIT
    S4 --> EXIT
    S5 --> EXIT
```

---

## 2. Module `shipping`

### CFG-SHP-01: `validateService(serviceId)` & `validateZone(zoneId)` (`sidepanel/modules/shipping/validation.js:20-49`)
- Cấu trúc đẳng cấu: $N = 7, E = 9 \implies V(G) = 4$

```mermaid
flowchart TD
    V1["V1 (L21/L39 a): typeof id !== 'string'"]
    V2["V2 (L21/L39 b): id.trim() === ''"]
    V3["V3 (L22/L40): return REQUIRED"]
    V4["V4 (L25-26/L43-44): key = id.trim(); !hasOwnProperty(MAP, key)"]
    V5["V5 (L27/L45): return INVALID"]
    V6["V6 (L30/L48): return { valid: true, item: MAP[key] }"]
    EXIT(["EXIT"])

    V1 -- "T" --> V3
    V1 -- "F" --> V2
    V2 -- "T" --> V3
    V2 -- "F" --> V4
    V4 -- "T" --> V5
    V4 -- "F" --> V6
    V3 --> EXIT
    V5 --> EXIT
    V6 --> EXIT
```

### CFG-SHP-02: `validateWeight(rawWeight)` & `validateDistance(rawDistance)` (`sidepanel/modules/shipping/validation.js:56-141`)
- Cấu trúc đẳng cấu (8 vị từ nguyên tử): $N = 16, E = 23 \implies V(G) = 9$
  - Với `validateWeight`: nhánh rỗng trả về `{ valid: false, WEIGHT_REQUIRED }`.
  - Với `validateDistance`: nhánh rỗng trả về `{ valid: true, value: 0, isProvided: false }`.

```mermaid
flowchart TD
    W1["W1 (L57a/L93a): raw === null"]
    W2["W2 (L57b/L93b): raw === undefined"]
    W3["W3 (L58/L94): return EmptyBranch1"]
    W4["W4 (L61-63/L97-99): str = String(raw); str.trim() === ''"]
    W5["W5 (L64/L100): return EmptyBranch2"]
    W6["W6 (L67a/L103a): /\\s/.test(str)"]
    W7["W7 (L67b/L103b): !DECIMAL_REGEX.test(str)"]
    W8["W8 (L68/L104): return INVALID"]
    W9["W9 (L71-72/L112-113): num = Number(str); !Number.isFinite(num)"]
    W10["W10 (L73/L114): return INVALID"]
    W11["W11 (L76/L122): num < MIN"]
    W12["W12 (L77/L123): return MIN_ERROR"]
    W13["W13 (L80/L131): num > MAX"]
    W14["W14 (L81/L132): return MAX_ERROR"]
    W15["W15 (L84/L140): return { valid: true, value: num }"]
    EXIT(["EXIT"])

    W1 -- "T" --> W3
    W1 -- "F" --> W2
    W2 -- "T" --> W3
    W2 -- "F" --> W4
    W4 -- "T" --> W5
    W4 -- "F" --> W6
    W6 -- "T" --> W8
    W6 -- "F" --> W7
    W7 -- "T" --> W8
    W7 -- "F" --> W9
    W9 -- "T" --> W10
    W9 -- "F" --> W11
    W11 -- "T" --> W12
    W11 -- "F" --> W13
    W13 -- "T" --> W14
    W13 -- "F" --> W15
    W3 --> EXIT
    W5 --> EXIT
    W8 --> EXIT
    W10 --> EXIT
    W12 --> EXIT
    W14 --> EXIT
    W15 --> EXIT
```

### CFG-SHP-03: `calculateWeightFee(weightKg)` & `calculateDistanceFee(distanceKm)` (`sidepanel/modules/shipping/calculator.js:35-46, 62-73`)
- Cấu trúc đẳng cấu: $N = 6, E = 8 \implies V(G) = 4$

```mermaid
flowchart TD
    F1["F1 (L37/L64): typeof val !== 'number'"]
    F2["F2 (L38/L65): Number.isNaN(val)"]
    F3["F3 (L39/L66): val <= FREE_LIMIT"]
    F4["F4 (L41/L68): return 0"]
    F5["F5 (L44-45/L71-72): return Math.ceil(val - FREE_LIMIT) * RATE"]
    EXIT(["EXIT"])

    F1 -- "T" --> F4
    F1 -- "F" --> F2
    F2 -- "T" --> F4
    F2 -- "F" --> F3
    F3 -- "T" --> F4
    F3 -- "F" --> F5
    F4 --> EXIT
    F5 --> EXIT
```

### CFG-SHP-04: `calculateShippingTotal(params)` (`sidepanel/modules/shipping/calculator.js:108-182`)
- $N = 7, E = 10 \implies V(G) = 5$

```mermaid
flowchart TD
    T0["T0 (L108-122): Destructure params & run 4 validations"]
    T1["T1 (L124a): !sCheck.valid"]
    T2["T2 (L124b): !zCheck.valid"]
    T3["T3 (L124c): !wCheck.valid"]
    T4["T4 (L124d): !dCheck.valid"]
    T5["T5 (L125-134): return { valid: false, errors, data: null }"]
    T6["T6 (L137-181): Compute fees & return { valid: true, data }"]

    T0 --> T1
    T1 -- "T" --> T5
    T1 -- "F" --> T2
    T2 -- "T" --> T5
    T2 -- "F" --> T3
    T3 -- "T" --> T5
    T3 -- "F" --> T4
    T4 -- "T" --> T5
    T4 -- "F" --> T6
```
