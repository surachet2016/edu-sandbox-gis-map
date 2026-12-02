/* กฎความเป็นส่วนตัวสำหรับหน้าจอรวมกลุ่ม (ใช้ทั้งในเบราว์เซอร์และ Node เพื่อทดสอบ)
 * 1) ช่องที่มี 1..K-1 คน แสดงเป็น "<5"  (K = 5)
 * 2) complementary suppression: ถ้าแถวหรือคอลัมน์ที่แสดงยอดรวมมีช่องที่ถูกปิดเพียงช่องเดียว
 *    จะคำนวณช่องนั้นย้อนกลับจากยอดรวมได้ จึงต้องปิดช่องที่เล็กที่สุดถัดไปในแถว/คอลัมน์เดียวกันด้วย
 * ศูนย์จริงแสดงเป็น 0 (ไม่ปิด) เพราะไม่ระบุตัวบุคคล
 */
(function (root) {
  var K = 5;

  function isSmall(n) { return n > 0 && n < K; }

  /** ปิดตัวเลขเดี่ยว: คืนข้อความสำหรับแสดง */
  function suppress(n, k) {
    k = k || K;
    return (n > 0 && n < k) ? "<" + k : String(n);
  }

  /**
   * ปิดตารางไขว้ matrix[r][c] (จำนวนคน) ที่แสดงยอดรวมแถว/คอลัมน์
   * คืน {hidden:[[bool]], rowTotals, colTotals, total}
   */
  function suppressMatrix(matrix, k) {
    k = k || K;
    var R = matrix.length, C = matrix[0].length, r, c;
    var hidden = matrix.map(function (row) { return row.map(function (v) { return v > 0 && v < k; }); });

    var changed = true, guard = 0;
    while (changed && guard++ < 100) {
      changed = false;
      for (r = 0; r < R; r++) {
        var hid = [], vis = [];
        for (c = 0; c < C; c++) (hidden[r][c] ? hid : vis).push(c);
        if (hid.length === 1 && vis.length) {          // ย้อนคำนวณได้ → ปิดช่องที่เล็กที่สุดที่เหลือ
          var best = vis.reduce(function (a, b) { return matrix[r][a] <= matrix[r][b] ? a : b; });
          hidden[r][best] = true; changed = true;
        }
      }
      for (c = 0; c < C; c++) {
        var hidC = [], visC = [];
        for (r = 0; r < R; r++) (hidden[r][c] ? hidC : visC).push(r);
        if (hidC.length === 1 && visC.length) {
          var bestR = visC.reduce(function (a, b) { return matrix[a][c] <= matrix[b][c] ? a : b; });
          hidden[bestR][c] = true; changed = true;
        }
      }
    }
    var rowTotals = matrix.map(function (row) { return row.reduce(function (s, v) { return s + v; }, 0); });
    var colTotals = []; for (c = 0; c < C; c++) { var t = 0; for (r = 0; r < R; r++) t += matrix[r][c]; colTotals.push(t); }
    var total = rowTotals.reduce(function (s, v) { return s + v; }, 0);
    return { hidden: hidden, rowTotals: rowTotals, colTotals: colTotals, total: total };
  }

  /** รายการ 1 มิติ: [{label, n}] → ปิดช่องเล็ก และปิดช่องเล็กที่สุดถัดไปถ้าแสดงยอดรวมแล้วย้อนคำนวณได้ */
  function suppressList(items, showTotal, k) {
    k = k || K;
    var hidden = items.map(function (it) { return it.n > 0 && it.n < k; });
    var nh = hidden.filter(Boolean).length;
    if (showTotal && nh === 1) {
      var idx = -1, min = Infinity;
      items.forEach(function (it, i) { if (!hidden[i] && it.n < min) { min = it.n; idx = i; } });
      if (idx >= 0) hidden[idx] = true;
    }
    return items.map(function (it, i) { return { label: it.label, n: it.n, hidden: hidden[i], text: hidden[i] ? "<" + k : String(it.n) }; });
  }

  /** ตรวจว่าข้อความที่จะแสดงมีตัวเลขกลุ่มเล็กหลุดหรือไม่ (ใช้ในการทดสอบ) */
  function leaks(cells, k) {
    k = k || K;
    return cells.filter(function (t) { return /^\d+$/.test(String(t)) && +t > 0 && +t < k; });
  }

  var api = { K: K, isSmall: isSmall, suppress: suppress, suppressMatrix: suppressMatrix, suppressList: suppressList, leaks: leaks };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Privacy = api;
})(typeof window !== "undefined" ? window : globalThis);
