// temp
export function getQc3RowClass(qc2, qc3) {
  switch (true) {
    case !qc2 && !qc3:
      return "qc3-N";
    case qc2 && !qc3:
      return "qc3-P";
    case !qc2 && qc3:
      return "accept";
    case qc2 && qc3:
      return "qc3-P";
    default:
      return "";
  }
}
