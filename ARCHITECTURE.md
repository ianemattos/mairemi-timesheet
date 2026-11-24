# System Architecture & Technical Specifications

## 1. File Structure
```text
/
├── index.html         # Complete Web Application (HTML5, Light Glassmorphism CSS, ES6 JS)
├── PRD.md             # Product Requirements & Financial Logic Specifications
├── ARCHITECTURE.md    # Data Schema & Component Architecture
└── GitHub_Deployment_Guide.md # Step-by-Step GitHub Pages Deployment Guide
```

---

## 2. Dual-View Responsive Component Architecture

```text
+-----------------------------------------------------------------------------------+
|                                 TOP NAVIGATION BAR                                |
|  Brand Logo (Mairemi Care)                  [ Mobile Log ]  |  [ Mac Dashboard ]  |
+-----------------------------------------------------------------------------------+
                                          |
            +-----------------------------+-----------------------------+
            |                                                           |
            v                                                           v
+---------------------------------------+   +-------------------------------------------------------+
|          MOBILE VIEW (IANE)           |   |            MAC DASHBOARD VIEW (MIKA)                  |
| - Compact Glass Card                  |   | - Left Sidebar: Executive Monthly Breakdown           |
| - SVG Ring Gauge (80h Bank)           |   |   * Guaranteed Floor: €1,240.00                       |
| - Guaranteed Base + Bonus Hero        |   |   * Overtime Pay (>80h)                               |
| - Collapsible Manual Form             |   |   * Itemized Multipliers (Eve, Night, Wknd, Holiday)  |
| - Mobile Timeline Feed                |   | - Right Main Column: Detailed Audit Ledger Table      |
| - Bottom Floating Action Bar          |   | - 1-Click Print / PDF Report Generator                |
+---------------------------------------+   +-------------------------------------------------------+
```

---

## 3. Data Persistence & Schema

All state is stored client-side in browser `localStorage`:
* `mairemi_shifts`: JSON Array of shift record objects.
* `mairemi_active_shift`: ISO Timestamp string for live shift timer.

### Shift Record Object Schema (`localStorage: mairemi_shifts`)
```json
{
  "id": "1731245400000",
  "date": "2026-11-10",
  "start": "15:00",
  "end": "20:00",
  "notes": "Park visit with Maire & Remi",
  "totalHours": 5.0,
  "extraPay": 4.65,
  "tags": ["Eve"],
  "breakdown": {
    "eveBonus": 4.65,
    "nightBonus": 0.0,
    "satBonus": 0.0,
    "sunBonus": 0.0
  }
}
```
