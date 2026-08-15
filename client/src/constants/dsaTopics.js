export const DSA_TOPIC_ORDER = [
  'Arrays',
  'Sorting',
  '2D Arrays',
  'Strings',
  'Two Pointer',
  'Sliding Window',
  'Binary Search',
  'Linked List',
  'Stack',
  'Queue & Deque',
  'Recursion',
  'Backtracking',
  'Binary Tree',
  'BST',
  'Heap',
  'HashMap',
  'Graph',
  'Greedy',
  'Dynamic Programming',
  'Trie',
  'Bit Manipulation',
  'Segment Tree',
  'Disjoint Set Union',
  'Advanced Graphs',
]

export const getDSATopicOrder = (topicName) => {
  const idx = DSA_TOPIC_ORDER.indexOf(topicName)
  return idx === -1 ? Number.MAX_SAFE_INTEGER : idx
}

export const getDSADisplayTopic = (problem) => {
  if (problem?.topic === 'Arrays' && problem?.subtopic === 'Matrix') return '2D Arrays'
  return problem?.topic || ''
}
