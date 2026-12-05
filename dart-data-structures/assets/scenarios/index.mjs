import { collectionsLab } from '#lab-collections';
import { binarySearchLab } from '#lab-binary-search';
import { hashingLab } from '#lab-hashing';
import { raceLab } from '#lab-race';
import { graphLab } from '#lab-graph';
import { bugLab } from '#lab-bug';

export const catalog = [
  collectionsLab,
  binarySearchLab,
  hashingLab,
  raceLab,
  graphLab,
  bugLab,
];

export function findScenario(id, extras = []) {
  return [...catalog, ...extras].find(item => item.id === id);
}
