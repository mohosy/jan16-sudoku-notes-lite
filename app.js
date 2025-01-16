const board = document.getElementById("board");
const clearButton = document.getElementById("clear");
const sampleButton = document.getElementById("sample");
const conflictsEl = document.getElementById("conflicts");

const cells = [];

function makeCell(r, c) {
  const input = document.createElement("input");
  input.className = "cell";
  if ((c + 1) % 3 === 0 && c !== 8) input.classList.add("block-right");
  if ((r + 1) % 3 === 0 && r !== 8) input.classList.add("block-bottom");

  input.maxLength = 1;
  input.inputMode = "numeric";
  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^1-9]/g, "");
    validate();
  });

  return input;
}

for (let r = 0; r < 9; r += 1) {
  cells[r] = [];
  for (let c = 0; c < 9; c += 1) {
    const input = makeCell(r, c);
    cells[r][c] = input;
    board.append(input);
  }
}

function findConflicts() {
  const bad = new Set();

  const markDuplicate = (coords) => {
    const map = new Map();
    coords.forEach(([r, c]) => {
      const v = cells[r][c].value;
      if (!v) return;
      if (!map.has(v)) map.set(v, []);
      map.get(v).push(`${r},${c}`);
    });
    for (const positions of map.values()) {
      if (positions.length > 1) positions.forEach((p) => bad.add(p));
    }
  };

  for (let i = 0; i < 9; i += 1) {
    markDuplicate(Array.from({ length: 9 }, (_, c) => [i, c]));
    markDuplicate(Array.from({ length: 9 }, (_, r) => [r, i]));
  }

  for (let br = 0; br < 3; br += 1) {
    for (let bc = 0; bc < 3; bc += 1) {
      const coords = [];
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 3; c += 1) {
          coords.push([br * 3 + r, bc * 3 + c]);
        }
      }
      markDuplicate(coords);
    }
  }

  return bad;
}

function validate() {
  const conflicts = findConflicts();
  let count = 0;

  for (let r = 0; r < 9; r += 1) {
    for (let c = 0; c < 9; c += 1) {
      const key = `${r},${c}`;
      const has = conflicts.has(key);
      cells[r][c].classList.toggle("conflict", has);
      if (has) count += 1;
    }
  }

  conflictsEl.textContent = `Conflicts: ${count}`;
}

clearButton.addEventListener("click", () => {
  cells.flat().forEach((cell) => {
    cell.value = "";
    cell.classList.remove("conflict");
  });
  conflictsEl.textContent = "Conflicts: 0";
});

sampleButton.addEventListener("click", () => {
  const sample = [
    "530070000",
    "600195000",
    "098000060",
    "800060003",
    "400803001",
    "700020006",
    "060000280",
    "000419005",
    "000080079"
  ];

  sample.forEach((row, r) => {
    row.split("").forEach((ch, c) => {
      cells[r][c].value = ch === "0" ? "" : ch;
    });
  });

  validate();
});
