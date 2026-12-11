<?php
$a = $b = null;
$operasi = $tertinggi = $piramid = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $a = (int) $_POST["a"];
    $b = (int) $_POST["b"];

    // 1. Jika A lebih besar -> jumlah, jika tidak -> kurang
    if ($a > $b) {
        $hasil = $a + $b;
        $operasi = "A lebih besar dari B, maka dijumlahkan: $a + $b = $hasil";
    } else {
        $hasil = $a - $b;
        $operasi = "A tidak lebih besar dari B, maka dikurangkan: $a - $b = $hasil";
    }

    // 2. Cari nilai tertinggi
    $tertinggi = ($a > $b) ? $a : $b;

    // 3. Cetak piramid setinggi nilai tertinggi
    for ($i = 1; $i <= $tertinggi; $i++) {
        $piramid .= str_repeat(" ", $tertinggi - $i);
        $piramid .= str_repeat("*", 2 * $i - 1) . "\n";
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tugas Mandiri</title>
</head>
<body>
  <h2>Form Nilai A dan B</h2>

  <form method="post">
    <label>Nilai A: <input type="number" name="a" value="<?= $a ?>" required></label><br><br>
    <label>Nilai B: <input type="number" name="b" value="<?= $b ?>" required></label><br><br>
    <button type="submit">Proses</button>
  </form>

  <?php if ($_SERVER["REQUEST_METHOD"] === "POST"): ?>
    <h3>Hasil</h3>
    <p><?= $operasi ?></p>
    <p>Nilai tertinggi: <?= $tertinggi ?></p>
    <pre><?= $piramid ?></pre>
  <?php endif; ?>
</body>
</html>