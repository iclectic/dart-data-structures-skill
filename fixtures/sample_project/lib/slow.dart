bool hasId(List<String> items, String id) {
  for (final item in items) {
    if (items.contains(id)) return true; // inefficient membership inside loop
  }
  return false;
}

List<String> sortCopy(List<String> items) {
  final copy = items.toList();
  copy.sort();
  copy.sort(); // repeated sort
  return copy;
}
