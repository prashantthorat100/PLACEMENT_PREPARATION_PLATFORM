/**
 * DSA Problems Seed Script
 * Run: node server/scripts/seedDSA.js
 * Idempotent — safe to re-run; uses upsert on `number` field.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const DSAProblem = require('../models/DSAProblem');

const C = {
  amz: 'Amazon', goog: 'Google', ms: 'Microsoft', adobe: 'Adobe',
  flip: 'Flipkart', oracle: 'Oracle', uber: 'Uber', apple: 'Apple',
  atlas: 'Atlassian', wmt: 'Walmart', sf: 'Salesforce', nv: 'NVIDIA',
  tcs: 'TCS', infy: 'Infosys', acc: 'Accenture', cap: 'Capgemini',
  fb: 'Meta',
};

// Helper to build problem objects
const p = (number, title, difficulty, topic, subtopic, companies, sources, leetSlug, ytId, artSlug, hints, imp, freq, acc, time) => ({
  number, title, difficulty, topic, subtopic,
  companies, sheetSources: sources,
  leetcodeUrl: leetSlug ? `https://leetcode.com/problems/${leetSlug}/` : '',
  youtubeUrl:  ytId     ? `https://www.youtube.com/watch?v=${ytId}`    : '',
  articleUrl:  artSlug  ? `https://takeuforward.org/data-structure/${artSlug}/` : '',
  hints: hints || [],
  importanceRating: imp || 3,
  interviewFrequency: freq || 5,
  acceptanceRate: acc || 0,
  estimatedTime: time || 30,
  slug: `${number}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '')}`,
});

const S = ['Striver A2Z', 'Apna College'];
const SS = ['Striver A2Z'];

const problems = [
  // ═══════════════════════════════════════════════════════
  // ARRAYS  (1 – 40)
  // ═══════════════════════════════════════════════════════
  p(1,'Two Sum','Easy','Arrays','Hashing',[C.amz,C.goog,C.ms,C.adobe],S,'two-sum','dRUpbt8vHpo','two-sum-check-if-a-pair-with-given-sum-exists-in-array',['Use a HashMap to store complements','Iterate once: check if target-num exists in map'],5,10,49.1,15),
  p(2,'Best Time to Buy and Sell Stock','Easy','Arrays','Greedy',[C.amz,C.goog,C.ms],S,'best-time-to-buy-and-sell-stock','ioii9ggS-Uw','stock-buy-and-sell',['Track minimum price seen so far','Current profit = price - minPrice'],5,10,54.2,15),
  p(3,'Contains Duplicate','Easy','Arrays','Hashing',[C.amz,C.apple,C.ms],S,'contains-duplicate','3OamzN4kFU8','contains-duplicate',['Use a HashSet','If element already in set → duplicate found'],4,8,61.3,10),
  p(4,'Maximum Subarray','Medium','Arrays','DP',[C.amz,C.ms,C.goog,C.adobe],S,'maximum-subarray','vmE0l7yECZA','maximum-subarray-kadanes-algorithm',['Kadane\'s algorithm','If current sum < 0, reset to current element'],5,10,49.8,20),
  p(5,'Product of Array Except Self','Medium','Arrays','Prefix Sum',[C.amz,C.goog,C.ms,C.fb],S,'product-of-array-except-self','bNvIQI2wAjk','product-of-array-except-self',['Use left and right product arrays','Optimise to O(1) space with running product'],5,9,65.2,25),
  p(6,'Maximum Product Subarray','Medium','Arrays','DP',[C.amz,C.ms,C.adobe],S,'maximum-product-subarray','hnswaLJvvaQ','maximum-product-subarray',['Track both max and min products','Negatives can flip max to min'],4,8,34.8,25),
  p(7,'Find Minimum in Rotated Sorted Array','Medium','Arrays','Binary Search',[C.amz,C.ms,C.goog],S,'find-minimum-in-rotated-sorted-array','nhEMDSZPFK8','find-minimum-in-rotated-sorted-array',['Use binary search','If mid > right, minimum is in right half'],5,9,48.9,20),
  p(8,'Search in Rotated Sorted Array','Medium','Arrays','Binary Search',[C.amz,C.goog,C.ms,C.adobe],S,'search-in-rotated-sorted-array','5iBDOhKXqd0','search-element-in-a-rotated-sorted-array',['Binary search with extra pivot check','One half is always sorted'],5,10,39.2,25),
  p(9,'3Sum','Medium','Arrays','Two Pointer',[C.amz,C.goog,C.ms,C.adobe,C.flip],S,'3sum','jzZsG8n2R9A','3-sum',['Sort first, then fix one element','Use two-pointer for remaining two'],5,9,32.8,30),
  p(10,'Container With Most Water','Medium','Arrays','Two Pointer',[C.amz,C.goog,C.ms],S,'container-with-most-water','UuiTKBwPgAo','container-with-most-water',['Two pointers from both ends','Move the pointer with smaller height'],5,9,54.4,20),
  p(11,'Set Matrix Zeroes','Medium','Arrays','Matrix',[C.amz,C.ms,C.adobe],S,'set-matrix-zeroes','T41rL0L-Vs4','set-matrix-zeroes-o1-extra-space',['Use first row and column as markers','Process carefully to avoid overwriting'],4,8,53.4,25),
  p(12,'Spiral Matrix','Medium','Arrays','Matrix',[C.amz,C.ms,C.goog],S,'spiral-matrix','BJnMZNwlnzY','spiral-traversal-of-matrix',['Maintain four boundaries','Shrink boundaries after each pass'],4,8,46.7,25),
  p(13,'Rotate Image','Medium','Arrays','Matrix',[C.amz,C.ms,C.goog,C.adobe],S,'rotate-image','Y72QgLMQots','rotate-image-by-90-degree',['Transpose the matrix first','Then reverse each row'],4,8,72.3,20),
  p(14,'Jump Game','Medium','Arrays','Greedy',[C.amz,C.ms],S,'jump-game','Bn4aCJpf_I8','jump-game',['Track maximum reachable index','If i > maxReach at any point, return false'],4,7,38.4,20),
  p(15,'Jump Game II','Medium','Arrays','Greedy',[C.amz,C.goog],S,'jump-game-ii','dJ7sWiOoK7g','jump-game-2',['Greedy: always jump to the position that gives max reach','Count jumps when current range is exhausted'],4,7,39.5,25),
  p(16,'Merge Intervals','Medium','Arrays','Sorting',[C.amz,C.goog,C.ms,C.fb],S,'merge-intervals','IexN60k62jo','merge-overlapping-subintervals',['Sort by start time','Merge if current start <= previous end'],5,9,46.4,25),
  p(17,'Insert Interval','Medium','Arrays','Binary Search',[C.amz,C.goog],S,'insert-interval','A8NUOmlwOlM','insert-and-merge-intervals',['Three phases: before, overlap, after','Merge all overlapping intervals'],4,8,39.2,25),
  p(18,'Non-overlapping Intervals','Medium','Arrays','Greedy',[C.amz,C.goog],S,'non-overlapping-intervals',null,'non-overlapping-intervals',['Sort by end time','Greedy: keep interval with earliest end'],4,7,51.5,25),
  p(19,'Trapping Rain Water','Hard','Arrays','Two Pointer',[C.amz,C.goog,C.ms,C.adobe,C.flip],S,'trapping-rain-water','m18Hntz4WHs','trapping-rainwater-problem',['Two pointer approach','Water at index = min(maxL, maxR) - height[i]'],5,10,60.5,40),
  p(20,'First Missing Positive','Hard','Arrays','Cyclic Sort',[C.amz,C.goog,C.ms],S,'first-missing-positive','8g78yfzMBtg','smallest-missing-positive-number',['Place each number at index num-1','Scan for first index where arr[i] != i+1'],5,8,37.3,35),
  p(21,'Pascal\'s Triangle','Easy','Arrays','DP',[C.amz,C.ms,C.adobe],S,'pascals-triangle','nPmKoYClppQ','program-to-generate-pascals-triangle',['Each element = above-left + above-right','Boundary elements are always 1'],3,6,68.2,15),
  p(22,'Majority Element','Easy','Arrays','Boyer-Moore',[C.amz,C.goog,C.ms,C.adobe],S,'majority-element','AoX3BPWNnoE','find-the-majority-element-that-occurs-more-than-n-2-times',['Boyer-Moore Voting Algorithm','Count resets to 0 when votes cancel'],4,8,63.4,15),
  p(23,'Missing Number','Easy','Arrays','Math',[C.amz,C.ms],S,'missing-number','1tRmdFcn6LQ','missing-number',['Sum formula: n*(n+1)/2 - actual sum','Or use XOR'],3,7,65.4,10),
  p(24,'Single Number','Easy','Arrays','Bit Manipulation',[C.amz,C.ms,C.goog],S,'single-number','qMPX-dtae4c','single-number',['XOR all elements together','Pairs cancel out'],4,8,70.4,10),
  p(25,'Move Zeroes','Easy','Arrays','Two Pointer',[C.amz,C.ms,C.goog],S,'move-zeroes','wqVSGE_8ZNk','move-all-zeroes-to-end-of-the-array',['Two-pointer: slow for position, fast for scanning','Swap non-zero with position of slow pointer'],3,7,61.8,10),
  p(26,'Next Permutation','Medium','Arrays','Math',[C.amz,C.ms,C.goog,C.adobe],S,'next-permutation','JDOXKqF60RQ','next_permutation-find-next-lexicographically-greater-permutation',['Find rightmost ascending pair','Swap with next greater element, then reverse suffix'],5,9,38.9,30),
  p(27,'Sort Colors','Medium','Arrays','Dutch National Flag',[C.amz,C.goog,C.ms],S,'sort-colors','tp8JIuCXBaU','sort-an-array-of-0s-1s-and-2s',['Dutch National Flag algorithm','Three pointers: low, mid, high'],5,9,57.1,20),
  p(28,'Best Time to Buy and Sell Stock II','Medium','Arrays','Greedy',[C.amz,C.ms],S,'best-time-to-buy-and-sell-stock-ii','HWJ_G2SLOYk','stock-buy-and-sell-ii',['Add all positive differences','Greedy: buy every valley, sell every peak'],4,7,65.4,15),
  p(29,'Subarray Sum Equals K','Medium','Arrays','Prefix Sum',[C.amz,C.goog,C.ms,C.adobe,C.fb],S,'subarray-sum-equals-k','MHoCigwX_hE','subarray-sum-equals-k',['HashMap of prefix sums','Count = map[prefix - k]'],5,9,43.9,25),
  p(30,'Longest Consecutive Sequence','Medium','Arrays','HashSet',[C.amz,C.goog,C.ms],S,'longest-consecutive-sequence','oO5uLE_K1rI','longest-consecutive-sequence',['Use HashSet for O(1) lookup','Only start counting from sequence start'],5,9,46.3,25),
  p(31,'4Sum','Medium','Arrays','Two Pointer',[C.amz,C.goog],S,'4sum','EYeR-mB5HEg','4-sum',['Sort array','Reduce to 2Sum with two outer loops'],4,7,36.6,35),
  p(32,'Majority Element II','Medium','Arrays','Boyer-Moore',[C.amz,C.ms,C.goog],S,'majority-element-ii','yDbkQd9zeQc','majority-element-ii-n-3-times',['Extended Boyer-Moore: two candidates','Verify the candidates in second pass'],4,7,44.8,25),
  p(33,'Unique Paths','Medium','Arrays','DP',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'unique-paths','sdl1ET1gKlc','grid-unique-paths',['DP: paths[i][j] = paths[i-1][j] + paths[i][j-1]','Combinatorics: C(m+n-2, m-1)'],4,8,63.3,20),
  p(34,'Reverse Pairs','Hard','Arrays','Merge Sort',[C.amz,C.ms],S,'reverse-pairs','S-ooC73hHnw','count-reverse-pairs',['Modified merge sort','Count during merge phase'],4,7,30.2,45),
  p(35,'Pow(x, n)','Medium','Arrays','Math',[C.amz,C.goog,C.ms],S,'powx-n','i0oPFnDlkJk','pow-x-n-x-to-the-power-of-n',['Binary exponentiation','Handle negative n'],4,8,33.9,20),
  p(36,'Find the Duplicate Number','Medium','Arrays','Floyd\'s Cycle',[C.amz,C.goog,C.ms],S,'find-the-duplicate-number','wjYnZCs803c','find-the-duplicate-in-an-array-of-n1-integers',['Floyd\'s cycle detection (tortoise & hare)','Treat array as linked list'],5,8,58.9,30),
  p(37,'Maximum Sum Circular Subarray','Medium','Arrays','Kadane',[C.amz,C.goog],S,'maximum-sum-circular-subarray',null,null,['Total sum - min subarray sum gives circular max','Take max of normal max and circular max'],3,6,36.7,30),
  p(38,'Count of Smaller Numbers After Self','Hard','Arrays','Merge Sort',[C.amz,C.goog],S,'count-of-smaller-numbers-after-self',null,null,['Modified merge sort, track original indices','Or use BIT (Fenwick tree)'],3,6,42.0,45),
  p(39,'Spiral Matrix II','Medium','Arrays','Matrix',[C.amz,C.ms],S,'spiral-matrix-ii',null,null,['Fill matrix in spiral order','Track four boundaries'],3,6,70.2,25),
  p(40,'Pascal\'s Triangle II','Easy','Arrays','DP',[C.ms],S,'pascals-triangle-ii',null,null,['Use previous row to build current','Or use formula: C(row, col)'],2,5,59.7,15),

  // ═══════════════════════════════════════════════════════
  // STRINGS  (41 – 70)
  // ═══════════════════════════════════════════════════════
  p(41,'Valid Anagram','Easy','Strings','Hashing',[C.amz,C.goog,C.ms],S,'valid-anagram','9ueIL0oFZkk','check-if-two-strings-are-anagram-of-each-other',['Sort both strings and compare','Or use frequency count array'],4,8,63.6,10),
  p(42,'Valid Palindrome','Easy','Strings','Two Pointer',[C.amz,C.ms,C.fb],S,'valid-palindrome','jbpUBOPXME4','valid-palindrome',['Two pointers from both ends','Skip non-alphanumeric characters'],4,8,44.6,10),
  p(43,'Longest Substring Without Repeating Characters','Medium','Strings','Sliding Window',[C.amz,C.goog,C.ms,C.adobe,C.flip],S,'longest-substring-without-repeating-characters','qtVh-5GXNHY','length-of-longest-substring-without-any-repeating-character',['Sliding window with HashSet','Shrink window when duplicate found'],5,10,33.9,20),
  p(44,'Longest Repeating Character Replacement','Medium','Strings','Sliding Window',[C.amz,C.goog],S,'longest-repeating-character-replacement','gqXU1UyA8pk','longest-repeating-character-replacement',['Sliding window: window is valid if size - maxCount <= k','Expand right, shrink left when invalid'],4,7,52.1,30),
  p(45,'Minimum Window Substring','Hard','Strings','Sliding Window',[C.amz,C.goog,C.ms,C.fb],S,'minimum-window-substring','jSto0O4fR6s','minimum-window-substring',['Sliding window with two frequency maps','Track how many characters are fully satisfied'],5,9,40.9,45),
  p(46,'Group Anagrams','Medium','Strings','Hashing',[C.amz,C.goog,C.ms],S,'group-anagrams','vzdNq5aij48','anagram-grouping',['Sort each word as key in HashMap','Group words with same sorted key'],4,8,67.8,20),
  p(47,'Palindromic Substrings','Medium','Strings','Expand Around Centre',[C.amz,C.goog],S,'palindromic-substrings','4RACzI5-Lus',null,['Expand from each centre outward','Count odd and even length palindromes separately'],4,7,68.1,25),
  p(48,'Longest Palindromic Substring','Medium','Strings','Expand Around Centre',[C.amz,C.goog,C.ms,C.adobe],S,'longest-palindromic-substring','UflHuQj6MVA','longest-palindromic-substring',['Expand from each centre','Or use DP: dp[i][j] = s[i]==s[j] && dp[i+1][j-1]'],5,9,32.5,30),
  p(49,'Roman to Integer','Easy','Strings','HashMap',[C.amz,C.ms,C.adobe],S,'roman-to-integer','3jNIAouJRDk',null,['Map each character to value','If current < next, subtract; else add'],3,7,58.4,15),
  p(50,'String to Integer (atoi)','Medium','Strings','Parsing',[C.amz,C.ms,C.fb],S,'string-to-integer-atoi',null,null,['Handle leading spaces, sign, overflow','Stop at non-digit character'],3,6,16.7,20),
  p(51,'Count and Say','Medium','Strings','Simulation',[C.amz,C.ms],S,'count-and-say',null,null,['Iterate and describe previous result','RLE encoding of previous string'],3,5,53.9,20),
  p(52,'Multiply Strings','Medium','Strings','Math',[C.amz,C.ms,C.goog],S,'multiply-strings',null,null,['Simulate grade-school multiplication','Result has at most m+n digits'],3,6,38.7,30),
  p(53,'Reverse Words in a String','Medium','Strings','Two Pointer',[C.amz,C.ms,C.fb],S,'reverse-words-in-a-string','W9pcEE09BvM',null,['Split on spaces, reverse array of words','Or two-pointer in-place approach'],3,6,33.0,15),
  p(54,'Repeated Substring Pattern','Easy','Strings','KMP',[C.amz,C.goog],S,'repeated-substring-pattern',null,null,['Check if string can be obtained by repeating substring','Concatenate s+s and search for s from index 1'],3,6,47.1,15),
  p(55,'First Unique Character in a String','Easy','Strings','Hashing',[C.amz,C.goog,C.ms],S,'first-unique-character-in-a-string','GUkpzbbgSKs',null,['Frequency count then second pass','Return index of first char with count 1'],3,7,60.4,10),
  p(56,'Isomorphic Strings','Easy','Strings','Hashing',[C.amz,C.goog],S,'isomorphic-strings','BmgfVlzdW4o',null,['Two HashMaps: s→t and t→s mapping','Ensure bijection'],3,6,43.0,15),
  p(57,'Word Break','Medium','Strings','DP',[C.amz,C.goog,C.ms,C.adobe,C.fb],S,'word-break','Sx8eBdhV9wM','word-break-problem-using-dynamic-programming',['DP: dp[i] = true if s[0..i] can be segmented','Check all word lengths for each position'],5,9,45.4,30),
  p(58,'Longest Common Prefix','Easy','Strings','Divide and Conquer',[C.amz,C.goog,C.ms,C.adobe],S,'longest-common-prefix','0sWShKSJSPo',null,['Vertical scanning across all strings','Or divide & conquer'],3,7,41.8,15),
  p(59,'Decode Ways','Medium','Strings','DP',[C.amz,C.ms,C.fb],S,'decode-ways','cQX6NBr18Ow',null,['dp[i] += dp[i-1] if valid single digit','dp[i] += dp[i-2] if valid two digits'],4,8,31.1,25),
  p(60,'Wildcard Matching','Hard','Strings','DP',[C.amz,C.goog,C.ms],S,'wildcard-matching','NRlZbuMQikw',null,['DP: dp[i][j] = true if p[0..j] matches s[0..i]','Handle * specially: matches empty or one+'],4,7,27.7,45),
  p(61,'Regular Expression Matching','Hard','Strings','DP',[C.amz,C.goog,C.fb],S,'regular-expression-matching','HAA6S5e0dog',null,['DP similar to wildcard','* means zero or more of preceding element'],4,7,28.0,45),
  p(62,'Implement strStr()','Easy','Strings','KMP',[C.amz,C.goog,C.ms],S,'find-the-index-of-the-first-occurrence-in-a-string',null,null,['KMP algorithm for O(n+m) solution','Build failure function from pattern'],4,7,36.4,20),
  p(63,'Largest Number','Medium','Strings','Sorting',[C.amz,C.ms,C.goog],S,'largest-number',null,null,['Custom comparator: compare a+b vs b+a','Sort in descending order'],4,7,32.4,20),
  p(64,'Remove Duplicate Letters','Medium','Strings','Stack',[C.goog],S,'remove-duplicate-letters',null,null,['Monotonic stack approach','Track last occurrence of each character'],3,6,44.2,30),
  p(65,'Minimum Remove to Make Valid Parentheses','Medium','Strings','Stack',[C.fb,C.amz],S,'minimum-remove-to-make-valid-parentheses',null,null,['Stack to track unmatched parentheses positions','Remove characters at those positions'],4,7,64.3,25),
  p(66,'Valid Parenthesis String','Medium','Strings','Greedy',[C.amz,C.goog],S,'valid-parenthesis-string',null,null,['Track range [minOpen, maxOpen]','Update ranges based on \'(\', \')\' and \'*\''],4,7,36.9,25),
  p(67,'Minimum Add to Make Parentheses Valid','Medium','Strings','Stack',[C.amz,C.goog],S,'minimum-add-to-make-parentheses-valid',null,null,['Count unmatched open and close','Return sum of both counts'],3,6,76.6,15),
  p(68,'Check if String is Palindrome After Replacement','Easy','Strings','Two Pointer',[C.fb],S,'valid-palindrome-ii',null,null,['Try skipping one character from left or right','Check if remaining is palindrome'],3,6,39.5,15),
  p(69,'Longest Common Subsequence','Medium','Strings','DP',[C.amz,C.goog,C.ms,C.adobe],S,'longest-common-subsequence','Ua0GhsJSlmU','longest-common-subsequence-dp-26',['Classic DP: if chars match, 1 + dp[i-1][j-1]','Else max(dp[i-1][j], dp[i][j-1])'],5,9,45.3,30),
  p(70,'Edit Distance','Hard','Strings','DP',[C.amz,C.goog,C.ms],S,'edit-distance','fJaXyFTJ4Xk','edit-distance-dp-33',['DP with insert/delete/replace','If chars match: dp[i][j] = dp[i-1][j-1]'],5,9,52.6,40),

  // ═══════════════════════════════════════════════════════
  // TWO POINTER  (71 – 85)
  // ═══════════════════════════════════════════════════════
  p(71,'Two Sum II - Input Array Is Sorted','Medium','Two Pointer','Array',[C.amz,C.goog],S,'two-sum-ii-input-array-is-sorted',null,null,['Two pointers from both ends','Move inward based on sum comparison'],4,7,59.7,15),
  p(72,'Remove Duplicates from Sorted Array','Easy','Two Pointer','Array',[C.amz,C.ms,C.goog],S,'remove-duplicates-from-sorted-array',null,null,['Slow pointer tracks last unique position','Fast pointer scans ahead'],4,8,55.2,10),
  p(73,'Squares of a Sorted Array','Easy','Two Pointer','Array',[C.amz,C.goog],S,'squares-of-a-sorted-array',null,null,['Two pointers from both ends','Fill result from largest to smallest'],3,7,71.6,10),
  p(74,'3Sum Closest','Medium','Two Pointer','Array',[C.amz,C.ms],S,'3sum-closest',null,null,['Sort, then fix one element','Two pointer for remaining two, track closest sum'],4,7,44.5,25),
  p(75,'Boats to Save People','Medium','Two Pointer','Greedy',[C.amz],S,'boats-to-save-people',null,null,['Sort people by weight','Greedily pair heaviest with lightest if possible'],3,6,54.3,20),
  p(76,'Sort Array By Parity','Easy','Two Pointer','Array',[C.goog],S,'sort-array-by-parity',null,null,['Two pointers: even from left, odd from right','Swap when mismatched'],2,5,75.9,10),
  p(77,'Minimum Size Subarray Sum','Medium','Two Pointer','Sliding Window',[C.amz,C.goog,C.ms],S,'minimum-size-subarray-sum',null,null,['Sliding window: expand right, shrink left','Track minimum valid window length'],4,7,44.9,20),
  p(78,'Remove Element','Easy','Two Pointer','Array',[C.amz],S,'remove-element',null,null,['Two-pointer: overwrite matching elements','Count non-matching placements'],3,6,56.3,10),
  p(79,'Subarrays with K Different Integers','Hard','Two Pointer','Sliding Window',[C.goog],S,'subarrays-with-k-different-integers',null,null,['Answer = atMostK(k) - atMostK(k-1)','AtMostK uses sliding window'],3,6,57.3,35),
  p(80,'Partition Labels','Medium','Two Pointer','Greedy',[C.amz,C.goog],S,'partition-labels',null,null,['Find last occurrence of each character','Extend current partition to last occurrence'],4,7,79.3,20),
  p(81,'Valid Palindrome II','Easy','Two Pointer','String',[C.fb,C.amz],S,'valid-palindrome-ii',null,null,['Skip one character from left or right','Check if remaining is palindrome'],3,6,39.5,15),
  p(82,'Four Sum II','Medium','Two Pointer','Hashing',[C.amz,C.goog],S,'4sum-ii',null,null,['Split into two pairs, store sums in HashMap','Count pairs summing to zero'],3,6,56.8,25),
  p(83,'Longest Mountain in Array','Medium','Two Pointer','Array',[C.amz],S,'longest-mountain-in-array',null,null,['Expand from each peak both directions','Track left and right slopes'],3,6,40.3,25),
  p(84,'Count Number of Nice Subarrays','Medium','Two Pointer','Sliding Window',[C.amz],S,'count-number-of-nice-subarrays',null,null,['AtMostK(k) - AtMostK(k-1) technique','Count subarrays with exactly k odd numbers'],3,6,58.9,25),
  p(85,'Trapping Rain Water II','Hard','Two Pointer','Heap',[C.amz,C.goog],S,'trapping-rain-water-ii',null,null,['Min-heap BFS from borders','Water trapped = max border height - current cell height'],3,5,49.3,50),

  // ═══════════════════════════════════════════════════════
  // SLIDING WINDOW  (86 – 100)
  // ═══════════════════════════════════════════════════════
  p(86,'Sliding Window Maximum','Hard','Sliding Window','Deque',[C.amz,C.goog,C.ms],S,'sliding-window-maximum','2MmGzdiKR9Y','sliding-window-maximum',['Monotonic deque stores indices in decreasing order','Remove elements outside window from front'],5,9,46.5,35),
  p(87,'Fruit Into Baskets','Medium','Sliding Window','HashMap',[C.amz,C.goog],S,'fruit-into-baskets',null,null,['Sliding window with at most 2 distinct fruits','Shrink when more than 2 types appear'],4,7,43.0,25),
  p(88,'Longest Subarray of 1\'s After Deleting One Element','Medium','Sliding Window','Array',[C.amz],S,'longest-subarray-of-1s-after-deleting-one-element',null,null,['Allow at most one 0 in window','Shrink when zeros exceed 1'],3,6,64.7,20),
  p(89,'Max Consecutive Ones III','Medium','Sliding Window','Array',[C.amz,C.goog],S,'max-consecutive-ones-iii',null,null,['Sliding window: allow k flips (zeros)','Shrink when zeros in window exceed k'],4,7,63.9,20),
  p(90,'Permutation in String','Medium','Sliding Window','HashMap',[C.amz,C.ms,C.goog],S,'permutation-in-string',null,null,['Fixed-size sliding window of len(s1)','Compare frequency maps'],4,7,44.7,25),
  p(91,'Find All Anagrams in a String','Medium','Sliding Window','HashMap',[C.amz,C.ms],S,'find-all-anagrams-in-a-string',null,null,['Fixed window of size p, slide over s','Compare char frequencies'],4,7,49.3,25),
  p(92,'Number of Substrings Containing All Three Characters','Medium','Sliding Window','String',[C.goog,C.amz],S,'number-of-substrings-containing-all-three-characters',null,null,['Track last seen index of a, b, c','For each right, add min of last indices + 1'],3,6,64.3,25),
  p(93,'Binary Subarrays With Sum','Medium','Sliding Window','Prefix Sum',[C.amz,C.goog],S,'binary-subarrays-with-sum',null,null,['AtMostK(goal) - AtMostK(goal-1)','Or prefix sum with HashMap'],3,6,53.1,25),
  p(94,'Minimum Window Subsequence','Hard','Sliding Window','DP',[C.goog,C.fb],S,'minimum-window-subsequence',null,null,['Find window containing t as subsequence','Shrink from left after finding valid window'],3,5,43.4,40),
  p(95,'Longest Continuous Subarray With Absolute Diff','Medium','Sliding Window','Deque',[C.amz,C.goog],S,'longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit',null,null,['Maintain max and min deques','Shrink window when max - min > limit'],3,6,46.9,30),
  p(96,'Maximum Points You Can Obtain from Cards','Medium','Sliding Window','Array',[C.amz,C.goog],S,'maximum-points-you-can-obtain-from-cards',null,null,['Total - min subarray of size (n-k)','Or sliding window from both ends'],3,7,53.0,25),
  p(97,'Grumpy Bookstore Owner','Medium','Sliding Window','Array',[C.amz],S,'grumpy-bookstore-owner',null,null,['Base: sum when owner is not grumpy','Add max gain possible using technique window'],3,6,56.9,25),
  p(98,'Minimum Number of K Consecutive Bit Flips','Hard','Sliding Window','Array',[C.goog],S,'minimum-number-of-k-consecutive-bit-flips',null,null,['Track flips with difference array technique','Avoid re-flipping with prefix XOR'],3,5,51.3,40),
  p(99,'Longest Substring with At Most K Distinct Characters','Medium','Sliding Window','HashMap',[C.amz,C.goog,C.ms],S,'longest-substring-with-at-most-k-distinct-characters',null,null,['Sliding window + HashMap of char counts','Shrink when distinct chars exceed k'],4,7,46.8,25),
  p(100,'Longest Turbulent Subarray','Medium','Sliding Window','Array',[C.amz,C.goog],S,'longest-turbulent-subarray',null,null,['Track alternating comparison direction','Reset when pattern breaks'],3,5,47.4,20),

  // ═══════════════════════════════════════════════════════
  // BINARY SEARCH  (101 – 120)
  // ═══════════════════════════════════════════════════════
  p(101,'Binary Search','Easy','Binary Search','Array',[C.amz,C.goog,C.ms],S,'binary-search',null,'binary-search',['Classic: left, right, mid','Return -1 if not found'],4,8,56.3,10),
  p(102,'First Bad Version','Easy','Binary Search','Array',[C.amz,C.ms],S,'first-bad-version',null,null,['Binary search on version numbers','Find leftmost bad version'],3,7,44.4,10),
  p(103,'Search a 2D Matrix','Medium','Binary Search','Matrix',[C.amz,C.ms,C.goog,C.adobe],S,'search-a-2d-matrix','Ber54nLkK9E','search-element-in-a-2d-matrix',['Treat matrix as 1D sorted array','Map mid to row=mid/cols, col=mid%cols'],4,8,49.5,20),
  p(104,'Koko Eating Bananas','Medium','Binary Search','Parametric',[C.amz,C.goog],S,'koko-eating-bananas','U2SgjpejQqc',null,['Binary search on eating speed','Check feasibility for each candidate speed'],4,7,46.5,25),
  p(105,'Find Peak Element','Medium','Binary Search','Array',[C.amz,C.goog],S,'find-peak-element','HtSuA80QTyo',null,['Binary search: go toward higher neighbour','Peak guaranteed to exist at boundaries'],4,7,45.7,20),
  p(106,'Find K Closest Elements','Medium','Binary Search','Sliding Window',[C.amz,C.goog,C.ms],S,'find-k-closest-elements',null,null,['Binary search for leftmost boundary','Window of k elements'],3,6,46.4,25),
  p(107,'Search in Rotated Sorted Array II','Medium','Binary Search','Array',[C.amz,C.ms],S,'search-in-rotated-sorted-array-ii',null,null,['Handle duplicates: shrink boundaries when equal','Same logic as rotated binary search'],4,7,35.8,25),
  p(108,'Median of Two Sorted Arrays','Hard','Binary Search','Array',[C.amz,C.goog,C.ms,C.fb],S,'median-of-two-sorted-arrays','q6IEcCqzbx8','median-of-two-sorted-arrays',['Binary search on smaller array partition','Ensure left partition ≤ right partition'],5,9,35.0,50),
  p(109,'Aggressive Cows','Medium','Binary Search','Parametric',[C.amz,C.goog],SS,'aggressive-cows',null,null,['Binary search on minimum distance','Check if k cows can be placed with that distance'],5,8,58.0,30),
  p(110,'Book Allocation Problem','Medium','Binary Search','Parametric',[C.amz,C.ms,C.flip],S,'allocate-books',null,null,['Binary search on max pages allocated','Check if m students can share with that max'],5,8,40.0,30),
  p(111,'Capacity to Ship Packages Within D Days','Medium','Binary Search','Parametric',[C.amz,C.goog],S,'capacity-to-ship-packages-within-d-days',null,null,['Binary search on ship capacity','Simulate D days with given capacity'],4,7,67.5,25),
  p(112,'Minimum Number of Days to Make m Bouquets','Medium','Binary Search','Parametric',[C.amz],S,'minimum-number-of-days-to-make-m-bouquets',null,null,['Binary search on the day','Check feasibility for each candidate day'],4,7,54.8,25),
  p(113,'Nth Root of a Number','Medium','Binary Search','Math',[C.amz],SS,null,null,null,['Binary search in range [1, n]','Compare mid^k with n'],3,6,40.0,20),
  p(114,'Square Root (Floor)','Easy','Binary Search','Math',[C.amz,C.goog,C.ms],S,'sqrtx',null,null,['Binary search in range [0, x/2]','Find largest mid where mid*mid <= x'],3,7,37.0,15),
  p(115,'Single Element in a Sorted Array','Medium','Binary Search','Array',[C.amz,C.ms],S,'single-element-in-a-sorted-array',null,null,['Binary search: check if mid index is even or odd','Pair should be at (even, odd) positions'],4,7,57.8,20),
  p(116,'Minimum in Rotated Sorted Array II','Hard','Binary Search','Array',[C.amz,C.ms],S,'find-minimum-in-rotated-sorted-array-ii',null,null,['Handle duplicates: shrink right when equal','Otherwise standard rotated binary search'],3,6,43.3,30),
  p(117,'Divide Chocolate','Hard','Binary Search','Parametric',[C.goog],S,'divide-chocolate',null,null,['Binary search on minimum sweetness of cut','Check if k+1 pieces can have that sweetness'],3,6,56.7,35),
  p(118,'Count of Range Sum','Hard','Binary Search','Merge Sort',[C.goog],S,'count-of-range-sum',null,null,['Modified merge sort on prefix sums','Count pairs in valid range during merge'],3,5,36.3,50),
  p(119,'Random Pick with Weight','Medium','Binary Search','Prefix Sum',[C.amz,C.goog],S,'random-pick-with-weight',null,null,['Build prefix sum array','Binary search for random target in prefix sum'],3,6,46.5,20),
  p(120,'Painter\'s Partition Problem','Hard','Binary Search','Parametric',[C.amz,C.ms,C.flip],S,'painters-partition-problem',null,null,['Binary search on maximum board length','Check if k painters can cover with that max'],4,7,50.0,30),

  // ═══════════════════════════════════════════════════════
  // SORTING  (121 – 130)
  // ═══════════════════════════════════════════════════════
  p(121,'Merge Sort','Medium','Sorting','Divide and Conquer',[C.amz,C.goog,C.ms],S,'sort-an-array','jlHkDBEumP0','merge-sort',['Divide array in half recursively','Merge two sorted halves'],5,8,62.0,30),
  p(122,'Quick Sort','Medium','Sorting','Divide and Conquer',[C.amz,C.goog,C.ms],S,'sort-an-array',null,'quick-sort',['Choose pivot, partition around it','Recursively sort left and right partitions'],5,8,62.0,30),
  p(123,'Counting Sort','Easy','Sorting','Non-Comparison',[C.amz,C.goog],SS,null,null,null,['Count frequency of each element','Build output from counts'],3,6,40.0,15),
  p(124,'Radix Sort','Medium','Sorting','Non-Comparison',[C.amz,C.goog],SS,null,null,null,['Sort by each digit from LSB to MSB','Use counting sort as subroutine'],3,6,40.0,20),
  p(125,'Kth Largest Element in an Array','Medium','Sorting','QuickSelect',[C.amz,C.ms,C.goog,C.adobe],S,'kth-largest-element-in-an-array','XEmy3KiQU0A',null,['QuickSelect: partition and recurse on relevant side','Or use min-heap of size k'],5,9,65.0,25),
  p(126,'Sort a Linked List','Medium','Sorting','Merge Sort',[C.amz,C.ms,C.goog],S,'sort-list','TGveA1oFOwE','sort-linked-list',['Find middle, split, merge sort recursively','Bottom-up merge sort for O(1) space'],4,8,57.4,30),
  p(127,'Largest Number','Medium','Sorting','Comparator',[C.amz,C.ms,C.goog],S,'largest-number','WDx6Lq-NVAg',null,['Custom comparator: a+b > b+a?','Convert to string for comparison'],4,7,32.4,20),
  p(128,'Meeting Rooms II','Medium','Sorting','Heap',[C.amz,C.goog,C.ms,C.fb],S,'meeting-rooms-ii',null,null,['Sort by start time, min-heap of end times','Heap size = min rooms needed'],5,9,50.3,25),
  p(129,'Wiggle Sort II','Medium','Sorting','Array',[C.goog],S,'wiggle-sort-ii',null,null,['Find median, then 3-way partition','Place elements alternately'],3,5,32.2,35),
  p(130,'Relative Sort Array','Easy','Sorting','Comparator',[C.goog,C.amz],S,'relative-sort-array',null,null,['Map arr2 elements to priority','Sort with custom comparator'],2,5,67.7,15),

  // ═══════════════════════════════════════════════════════
  // LINKED LIST  (131 – 155)
  // ═══════════════════════════════════════════════════════
  p(131,'Reverse Linked List','Easy','Linked List','Traversal',[C.amz,C.goog,C.ms,C.adobe,C.flip],S,'reverse-linked-list','D2vS2NAsEw8','reverse-a-linked-list',['Iterative: prev, curr, next pointers','Recursive: reverse rest, adjust head'],5,10,73.9,15),
  p(132,'Linked List Cycle','Easy','Linked List','Floyd\'s Cycle',[C.amz,C.ms,C.goog,C.adobe],S,'linked-list-cycle','gBTe7lFR3vc','detect-cycle-in-a-linked-list',['Floyd\'s slow-fast pointer algorithm','If they meet, cycle exists'],5,10,46.5,15),
  p(133,'Merge Two Sorted Lists','Easy','Linked List','Merge',[C.amz,C.ms,C.goog,C.adobe],S,'merge-two-sorted-lists','XIdigk906UI','merge-two-sorted-linked-lists',['Iterative with dummy head','Recursively merge smaller heads'],5,9,62.6,15),
  p(134,'Middle of the Linked List','Easy','Linked List','Two Pointer',[C.amz,C.ms,C.goog],S,'middle-of-the-linked-list','A2_ldqM29ek',null,['Slow-fast pointer: slow moves 1, fast 2','When fast reaches end, slow is at middle'],4,8,77.3,10),
  p(135,'Remove Nth Node From End of List','Medium','Linked List','Two Pointer',[C.amz,C.ms,C.goog,C.adobe],S,'remove-nth-node-from-end-of-list','XVuQAVdkZbs','remove-nth-node-from-the-end-of-the-linked-list',['Two pointers n apart','Remove node when fast reaches end'],5,9,42.4,20),
  p(136,'Linked List Cycle II','Medium','Linked List','Floyd\'s Cycle',[C.amz,C.goog,C.ms],S,'linked-list-cycle-ii','No5esgNL3Ys','starting-point-of-loop-in-a-linked-list',['Floyd\'s + reset one pointer to head','Move both one step, meeting point = cycle start'],5,9,49.3,25),
  p(137,'Palindrome Linked List','Easy','Linked List','Two Pointer',[C.amz,C.ms,C.fb],S,'palindrome-linked-list','G5n3d-wqpEk','check-if-linked-list-is-palindrome',['Find middle, reverse second half','Compare first and reversed second half'],4,8,50.2,20),
  p(138,'Reorder List','Medium','Linked List','Reversal',[C.amz,C.ms,C.fb],S,'reorder-list','S5bO3LPY3jo',null,['Find mid, reverse second half','Merge first and reversed second interleaved'],4,8,56.7,25),
  p(139,'Copy List with Random Pointer','Medium','Linked List','HashMap',[C.amz,C.ms,C.goog,C.adobe],S,'copy-list-with-random-pointer','VNea1Z8a9nw',null,['HashMap of old→new nodes','Two-pass: create nodes, then set next and random'],5,9,54.2,25),
  p(140,'Add Two Numbers','Medium','Linked List','Math',[C.amz,C.ms,C.goog,C.adobe],S,'add-two-numbers','wgFPrzTjm7s',null,['Simulate addition with carry','Handle different lengths and final carry'],5,9,41.2,25),
  p(141,'Remove Duplicates from Sorted List','Easy','Linked List','Traversal',[C.amz,C.ms],S,'remove-duplicates-from-sorted-list',null,null,['Skip nodes with same value as current','Update next pointer'],3,7,51.3,10),
  p(142,'Intersection of Two Linked Lists','Easy','Linked List','Two Pointer',[C.amz,C.ms,C.goog],S,'intersection-of-two-linked-lists','D0X0haXkFVg','intersection-of-two-linked-lists',['Two pointers, switch to other list at end','They meet at intersection point'],4,8,52.2,15),
  p(143,'Odd Even Linked List','Medium','Linked List','Traversal',[C.amz,C.ms,C.goog,C.fb],S,'odd-even-linked-list','gMn_W4Nf6Nw',null,['Separate odd-indexed and even-indexed nodes','Connect odd list end to even list start'],4,7,61.2,20),
  p(144,'Flatten a Multilevel Doubly Linked List','Medium','Linked List','DFS',[C.amz,C.ms,C.adobe],S,'flatten-a-multilevel-doubly-linked-list',null,null,['DFS: when child found, flatten it and insert','Update prev/next pointers carefully'],4,7,54.6,30),
  p(145,'LRU Cache','Medium','Linked List','HashMap + DLL',[C.amz,C.goog,C.ms,C.fb,C.flip],S,'lru-cache','Xc4sGxQFdAU','design-lru-cache',['Doubly linked list + HashMap','O(1) get and put by combining both'],5,10,41.9,40),
  p(146,'Reverse Linked List II','Medium','Linked List','Reversal',[C.amz,C.ms,C.fb],S,'reverse-linked-list-ii','RF_M9taqGwA',null,['Reverse only the sublist from left to right','Use predecessor and successor pointers'],4,8,46.7,25),
  p(147,'Rotate List','Medium','Linked List','Two Pointer',[C.amz,C.ms],S,'rotate-list',null,null,['Find tail, connect to head to form ring','Break ring at correct position'],3,6,36.0,20),
  p(148,'Partition List','Medium','Linked List','Two Pointer',[C.amz],S,'partition-list',null,null,['Two dummy heads for less and greater partitions','Connect less partition to greater'],3,6,49.6,20),
  p(149,'Merge K Sorted Lists','Hard','Linked List','Heap',[C.amz,C.goog,C.ms,C.adobe,C.flip],S,'merge-k-sorted-lists','q5a5OAd47GE','merge-k-sorted-lists',['Min-heap of (val, listIndex, node)','Or divide and conquer merge pairs'],5,10,51.3,40),
  p(150,'Reverse Nodes in k-Group','Hard','Linked List','Reversal',[C.amz,C.ms,C.goog,C.fb],S,'reverse-nodes-in-k-group','lIar1skcQYI','reverse-linked-list-in-groups-of-size-k',['Reverse every k nodes','Use recursive or iterative approach'],5,9,57.9,40),
  p(151,'Sort List','Medium','Linked List','Merge Sort',[C.amz,C.goog],S,'sort-list','TGveA1oFOwE',null,['Merge sort: find mid, sort halves, merge','Bottom-up for O(1) extra space'],4,7,57.4,35),
  p(152,'Delete Node in a Linked List','Easy','Linked List','Traversal',[C.amz,C.ms,C.adobe],S,'delete-node-in-a-linked-list',null,null,['Copy next value to current node','Delete next node'],3,7,76.5,5),
  p(153,'Swap Nodes in Pairs','Medium','Linked List','Reversal',[C.amz,C.goog],S,'swap-nodes-in-pairs',null,null,['Swap every two adjacent nodes','Use dummy head for cleaner code'],3,6,60.4,20),
  p(154,'Add Two Numbers II','Medium','Linked List','Stack',[C.amz,C.ms],S,'add-two-numbers-ii',null,null,['Push digits to stacks, pop and add','Create new nodes for result'],3,6,60.2,25),
  p(155,'Flatten Binary Tree to Linked List','Medium','Linked List','Tree',[C.amz,C.ms,C.adobe],S,'flatten-binary-tree-to-linked-list','rKnD7rJT0x0',null,['Morris traversal or recursive approach','Link right subtree after flattened left'],4,7,62.2,25),

  // ═══════════════════════════════════════════════════════
  // STACK  (156 – 175)
  // ═══════════════════════════════════════════════════════
  p(156,'Valid Parentheses','Easy','Stack','String',[C.amz,C.goog,C.ms,C.adobe,C.flip],S,'valid-parentheses','WTzjTskDFMg','valid-parenthesis',['Push opening brackets, pop on closing','Stack empty at end → valid'],5,10,40.6,10),
  p(157,'Min Stack','Medium','Stack','Design',[C.amz,C.ms,C.goog,C.adobe],S,'min-stack','WxBXkU-gNrY','implement-min-stack',['Store (value, currentMin) pairs','O(1) push, pop, top, getMin'],4,8,52.7,20),
  p(158,'Implement Stack using Queues','Easy','Stack','Design',[C.amz,C.ms],S,'implement-stack-using-queues',null,null,['Two queues or one queue with rotation','Push to second queue, swap'],3,6,66.7,15),
  p(159,'Evaluate Reverse Polish Notation','Medium','Stack','Math',[C.amz,C.ms,C.goog],S,'evaluate-reverse-polish-notation',null,null,['Stack: push numbers, pop on operator','Apply operator to top two elements'],4,7,46.5,20),
  p(160,'Next Greater Element I','Easy','Stack','Monotonic Stack',[C.amz,C.ms,C.goog],S,'next-greater-element-i','68a1Dc_7NtM','next-greater-element',['Monotonic decreasing stack','Use HashMap for O(1) lookups'],4,8,72.5,20),
  p(161,'Next Greater Element II','Medium','Stack','Monotonic Stack',[C.amz,C.ms,C.goog],S,'next-greater-element-ii','Du881K7Ew5Y',null,['Process circular array by doubling it','Monotonic decreasing stack'],4,7,62.8,20),
  p(162,'Daily Temperatures','Medium','Stack','Monotonic Stack',[C.amz,C.ms,C.goog,C.adobe],S,'daily-temperatures','cTBiBSr8PSA','number-of-days-for-which-the-temperature-will-be-warmer',['Monotonic decreasing stack of indices','Calculate waiting days when popping'],5,9,66.5,20),
  p(163,'Largest Rectangle in Histogram','Hard','Stack','Monotonic Stack',[C.amz,C.goog,C.ms,C.fb],S,'largest-rectangle-in-histogram','X0X0Kr9FMaw','largest-rectangle-in-a-histogram',['Monotonic increasing stack','For each bar, extend to its boundaries'],5,9,43.5,40),
  p(164,'Maximal Rectangle','Hard','Stack','Monotonic Stack',[C.amz,C.goog,C.ms],S,'maximal-rectangle',null,null,['Build histogram for each row','Apply largest rectangle in histogram'],4,8,43.5,45),
  p(165,'Car Fleet','Medium','Stack','Monotonic Stack',[C.amz],S,'car-fleet',null,null,['Sort by position, process from target','Stack tracks distinct fleets'],3,6,49.0,25),
  p(166,'Asteroid Collision','Medium','Stack','Simulation',[C.amz,C.goog,C.ms],S,'asteroid-collision','LN7gYpF5Ei8',null,['Stack for positive asteroids','Negative asteroid destroys smaller positives'],4,7,44.2,20),
  p(167,'Basic Calculator II','Medium','Stack','Parsing',[C.amz,C.goog,C.ms,C.fb],S,'basic-calculator-ii',null,null,['Stack for numbers, handle precedence','Process at each operator or end of string'],4,7,43.7,30),
  p(168,'Decode String','Medium','Stack','Parsing',[C.amz,C.goog,C.ms,C.adobe],S,'decode-string','qB0zZKAS3M4',null,['Stack of (count, string) pairs','On \']\', pop and repeat string count times'],4,8,56.7,25),
  p(169,'Remove K Digits','Medium','Stack','Monotonic Stack',[C.amz,C.goog,C.ms],S,'remove-k-digits',null,null,['Monotonic increasing stack','Remove from stack when adding smaller digit'],4,7,30.9,25),
  p(170,'Simplify Path','Medium','Stack','String',[C.amz,C.goog,C.fb],S,'simplify-path',null,null,['Split by \'/\' and process components','Handle . and .. with stack'],3,7,39.8,20),
  p(171,'Score of Parentheses','Medium','Stack','Math',[C.amz,C.goog],S,'score-of-parentheses',null,null,['Track score with stack','Closing adds 2*top or 1 to parent'],3,6,64.9,20),
  p(172,'Maximum Frequency Stack','Hard','Stack','Design',[C.amz,C.goog,C.fb],S,'maximum-frequency-stack',null,null,['Map from frequency to stack','Track max frequency separately'],3,6,64.4,40),
  p(173,'Online Stock Span','Medium','Stack','Monotonic Stack',[C.amz,C.ms,C.goog],S,'online-stock-span',null,null,['Monotonic stack stores (price, span) pairs','Accumulate span from popped elements'],3,6,63.5,20),
  p(174,'Parsing A Boolean Expression','Hard','Stack','Parsing',[C.goog],S,'parsing-a-boolean-expression',null,null,['Stack-based evaluation','Process operators and operands carefully'],3,5,59.8,35),
  p(175,'Number of Visible People in a Queue','Hard','Stack','Monotonic Stack',[C.amz,C.goog],S,'number-of-visible-people-in-a-queue',null,null,['Process from right to left','Monotonic decreasing stack'],3,5,77.8,35),

  // ═══════════════════════════════════════════════════════
  // QUEUE & DEQUE  (176 – 185)
  // ═══════════════════════════════════════════════════════
  p(176,'Implement Queue using Stacks','Easy','Queue & Deque','Design',[C.amz,C.ms],S,'implement-queue-using-stacks',null,null,['Lazy transfer between two stacks','Transfer when dequeue stack is empty'],3,7,65.3,15),
  p(177,'Design Circular Queue','Medium','Queue & Deque','Design',[C.amz,C.ms,C.goog],S,'design-circular-queue',null,null,['Array with head and tail pointers','Modular arithmetic for wrap-around'],3,6,51.5,25),
  p(178,'Design Hit Counter','Medium','Queue & Deque','Design',[C.amz,C.ms,C.fb,C.goog],S,'design-hit-counter',null,null,['Queue of timestamps','Discard hits older than 5 minutes'],4,7,70.0,20),
  p(179,'Task Scheduler','Medium','Queue & Deque','Greedy',[C.amz,C.ms,C.goog,C.fb],S,'task-scheduler','s8p_-9TNNsg','task-scheduler',['Max-heap of frequencies + cooling queue','Idle time = gaps in schedule'],4,8,57.8,30),
  p(180,'Rotten Oranges','Medium','Queue & Deque','BFS',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'rotting-oranges','pUAPn9walE8','rotten-oranges',['Multi-source BFS from all rotten oranges','Track time level by level'],5,9,52.4,25),
  p(181,'Number of Islands','Medium','Queue & Deque','BFS/DFS',[C.amz,C.ms,C.goog,C.adobe,C.fb,C.flip],S,'number-of-islands','pV2zvpX_HGs','number-of-islands',['BFS/DFS to mark connected land','Count number of BFS/DFS calls needed'],5,10,57.5,20),
  p(182,'Walls and Gates','Medium','Queue & Deque','BFS',[C.amz,C.goog,C.fb],S,'walls-and-gates',null,null,['Multi-source BFS from all gates','Fill distances outward'],4,7,60.0,25),
  p(183,'Open the Lock','Hard','Queue & Deque','BFS',[C.amz,C.goog],S,'open-the-lock',null,null,['BFS from 0000 to target','Each state has 8 neighbours'],3,6,55.3,35),
  p(184,'Jump Game III','Medium','Queue & Deque','BFS',[C.amz,C.goog],S,'jump-game-iii',null,null,['BFS/DFS from start index','Can jump arr[i] left or right'],3,6,63.3,20),
  p(185,'Shortest Path in Binary Matrix','Medium','Queue & Deque','BFS',[C.amz,C.goog,C.ms],S,'shortest-path-in-binary-matrix',null,null,['BFS in 8 directions from (0,0) to (n-1,n-1)','Track visited cells'],4,7,42.0,25),

  // ═══════════════════════════════════════════════════════
  // RECURSION  (186 – 200)
  // ═══════════════════════════════════════════════════════
  p(186,'Fibonacci Number','Easy','Recursion','Math',[C.amz,C.ms,C.goog],S,'fibonacci-number',null,null,['Base cases: F(0)=0, F(1)=1','F(n) = F(n-1) + F(n-2) — memoize'],3,7,67.7,10),
  p(187,'Climbing Stairs','Easy','Recursion','DP',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'climbing-stairs','Y0lT9Fck7qI','climbing-stairs-dp-1',['dp[i] = dp[i-1] + dp[i-2] (Fibonacci)','Base: dp[1]=1, dp[2]=2'],5,9,51.4,15),
  p(188,'Power Set (Subsets)','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog,C.adobe],S,'subsets','REOH22_mb87','power-set-all-subsets',['Include/exclude decision at each step','2^n subsets total'],5,9,74.6,20),
  p(189,'Subsets II','Medium','Recursion','Backtracking',[C.amz,C.goog,C.ms],S,'subsets-ii',null,null,['Sort input, skip duplicates at same level','Include/exclude with deduplication'],4,7,56.1,25),
  p(190,'Permutations','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'permutations','YK78FU5Ffjw','print-all-permutations-of-a-string-or-array',['Swap elements at each position recursively','Backtrack by restoring swap'],5,9,74.0,25),
  p(191,'Permutations II','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog],S,'permutations-ii',null,null,['Sort input, use visited array','Skip duplicate elements at same depth'],4,7,57.4,30),
  p(192,'Combinations','Medium','Recursion','Backtracking',[C.amz,C.ms],S,'combinations',null,null,['For each element: include or skip','Prune when remaining elements < needed'],3,6,65.6,20),
  p(193,'Letter Combinations of a Phone Number','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog,C.fb],S,'letter-combinations-of-a-phone-number','0snEunAmt8Y',null,['Map each digit to letters','BFS or DFS through all combinations'],4,8,57.5,20),
  p(194,'Generate Parentheses','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog,C.adobe],S,'generate-parentheses','s9fokLfFHeE','generate-all-parentheses-ii',['Add \'(\' if open < n, add \')\' if close < open','Valid when open == close == n'],5,9,72.4,25),
  p(195,'Combination Sum','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'combination-sum','OyZyhGQpGkY','combination-sum-1',['Include element (allow reuse) or skip','Base: remaining == 0 → add to result'],5,9,68.6,25),
  p(196,'Combination Sum II','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog],S,'combination-sum-ii',null,null,['Sort, skip duplicates at same level','Each element used at most once'],4,7,52.6,25),
  p(197,'Palindrome Partitioning','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog],S,'palindrome-partitioning','WBgsABoK5OA','palindrome-partitioning',['Try all partitions, check palindrome','Backtrack when not palindrome'],4,7,67.8,30),
  p(198,'N-Queens','Hard','Recursion','Backtracking',[C.amz,C.goog,C.ms,C.adobe],S,'n-queens','i05h4ioASuQ','n-queen-problem',['Place queen row by row','Check column, diagonal, anti-diagonal conflicts'],5,9,66.3,40),
  p(199,'Sudoku Solver','Hard','Recursion','Backtracking',[C.amz,C.goog,C.ms,C.adobe],S,'sudoku-solver','8lMlDTLrBNs','sudoku-solver',['Try 1-9 for each empty cell','Backtrack on constraint violation'],4,8,59.2,45),
  p(200,'Word Search','Medium','Recursion','Backtracking',[C.amz,C.ms,C.goog,C.adobe],S,'word-search','pfiQ_PS1g8E','word-search-i',['DFS with backtracking on grid','Mark visited, restore on backtrack'],5,9,40.3,30),

  // ═══════════════════════════════════════════════════════
  // BACKTRACKING  (201 – 215)
  // ═══════════════════════════════════════════════════════
  p(201,'Rat in a Maze','Medium','Backtracking','Grid',[C.amz,C.ms,C.goog,C.tcs],S,null,null,null,['DFS with backtracking on grid','Mark cell visited, unmark on return'],5,8,50.0,30),
  p(202,'M Coloring Problem','Medium','Backtracking','Graph',[C.amz,C.ms,C.goog],S,null,null,null,['Try each of m colors for each vertex','Backtrack if no valid color'],4,7,50.0,30),
  p(203,'Word Search II','Hard','Backtracking','Trie',[C.amz,C.goog,C.ms],S,'word-search-ii',null,null,['Build Trie from word list','DFS on board, prune with Trie'],4,7,36.6,50),
  p(204,'Unique Paths III','Hard','Backtracking','Grid',[C.goog,C.amz],S,'unique-paths-iii',null,null,['DFS visiting all non-obstacle cells exactly once','Backtrack and restore visited status'],3,6,79.5,35),
  p(205,'Expression Add Operators','Hard','Backtracking','Math',[C.amz,C.goog,C.fb],S,'expression-add-operators',null,null,['Backtrack placing +, -, * between digits','Track current value and previous operand for *'],3,6,39.6,45),
  p(206,'All Paths From Source to Target','Medium','Backtracking','Graph',[C.amz,C.goog],S,'all-paths-from-source-to-target',null,null,['DFS from node 0 to n-1','Backtrack by removing last added node'],3,6,81.4,20),
  p(207,'Restore IP Addresses','Medium','Backtracking','String',[C.amz,C.goog,C.ms],S,'restore-ip-addresses',null,null,['Backtrack: try 1, 2, or 3 digit segments','Validate each segment (0-255, no leading zeros)'],3,6,44.0,30),
  p(208,'Remove Invalid Parentheses','Hard','Backtracking','BFS',[C.amz,C.fb,C.goog],S,'remove-invalid-parentheses',null,null,['BFS: try removing each parenthesis at each level','Stop at level that gives valid strings'],3,6,46.3,40),
  p(209,'Beautiful Arrangement','Medium','Backtracking','Permutation',[C.amz],S,'beautiful-arrangement',null,null,['Backtrack placing 1 to n at each position','Check divisibility condition'],3,5,63.7,25),
  p(210,'Robot Room Cleaner','Hard','Backtracking','Grid',[C.goog,C.amz,C.fb],S,'robot-room-cleaner',null,null,['DFS with relative directions','Backtrack by going back and turning around'],3,6,76.7,40),
  p(211,'Partition to K Equal Sum Subsets','Medium','Backtracking','Array',[C.amz,C.goog,C.ms],S,'partition-to-k-equal-sum-subsets',null,null,['Backtrack placing elements in k buckets','Prune when bucket sum exceeds target'],4,7,38.1,35),
  p(212,'Matchsticks to Square','Medium','Backtracking','Array',[C.goog,C.amz],S,'matchsticks-to-square',null,null,['Backtrack: place each stick in one of 4 sides','Sort descending for earlier pruning'],3,5,40.4,35),
  p(213,'Combination Sum III','Medium','Backtracking','Math',[C.amz,C.ms],S,'combination-sum-iii',null,null,['Digits 1-9, each used at most once','Backtrack when sum or count reached'],3,6,66.9,20),
  p(214,'Letter Case Permutation','Medium','Backtracking','String',[C.amz,C.goog],S,'letter-case-permutation',null,null,['Branch on lowercase/uppercase for each letter','Leave digits unchanged'],3,6,71.5,15),
  p(215,'Zuma Game','Hard','Backtracking','String',[C.goog,C.amz],S,'zuma-game',null,null,['Backtrack trying each insertion','Memoize current state for efficiency'],2,4,34.2,60),

  // ═══════════════════════════════════════════════════════
  // BINARY TREE  (216 – 245)
  // ═══════════════════════════════════════════════════════
  p(216,'Inorder Traversal','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog,C.adobe],S,'binary-tree-inorder-traversal','g_S5aan22t0','tree-traversals-inorder-preorder-postorder',['Recursive: left, root, right','Iterative with stack'],5,9,73.3,15),
  p(217,'Preorder Traversal','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog],S,'binary-tree-preorder-traversal',null,null,['Root, left, right','Iterative: push right then left'],4,8,65.2,15),
  p(218,'Postorder Traversal','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog],S,'binary-tree-postorder-traversal',null,null,['Left, right, root','Iterative: reverse of preorder with right first'],4,8,68.7,15),
  p(219,'Level Order Traversal','Medium','Binary Tree','BFS',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'binary-tree-level-order-traversal','6ZnyF3b8F4Y','level-order-traversal',['BFS with queue, process level by level','Track level boundaries with size'],5,9,65.9,20),
  p(220,'Maximum Depth of Binary Tree','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog,C.adobe],S,'maximum-depth-of-binary-tree','hTM3PhYE-xY','maximum-depth-of-a-binary-tree',['Recursive: 1 + max(left, right)','Or BFS counting levels'],5,9,73.8,10),
  p(221,'Invert Binary Tree','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog],S,'invert-binary-tree','OnSn2XEQ4MY',null,['Recursively swap left and right subtrees','Or BFS, swap children at each node'],4,8,76.1,10),
  p(222,'Symmetric Tree','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog,C.adobe],S,'symmetric-tree','Mao9uzMiDCE','check-whether-two-trees-are-mirror-of-each-other-or-not',['Mirror check: left.left vs right.right','And left.right vs right.left'],4,8,54.0,15),
  p(223,'Same Tree','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog],S,'same-tree',null,null,['Check value at each node and recurse','Both null → true, one null → false'],4,8,56.7,10),
  p(224,'Balanced Binary Tree','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog],S,'balanced-binary-tree','Yt1Dwxhy8iU','balanced-binary-tree-easiest-approach',['Return -1 for unbalanced from subtrees','abs(leftHeight - rightHeight) <= 1'],4,7,46.6,15),
  p(225,'Diameter of Binary Tree','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog,C.adobe],S,'diameter-of-binary-tree','bkcoAYTDkXY','diameter-of-binary-tree',['Diameter = left height + right height at each node','Track global max during DFS'],5,9,56.9,15),
  p(226,'Maximum Path Sum','Hard','Binary Tree','DFS',[C.amz,C.ms,C.goog,C.fb,C.adobe],S,'binary-tree-maximum-path-sum','Osz-eRq7Fez','maximum-sum-path-in-binary-tree',['At each node, max gain from left and right','Path can start from any node'],5,9,38.7,30),
  p(227,'Lowest Common Ancestor','Medium','Binary Tree','DFS',[C.amz,C.ms,C.goog,C.fb,C.adobe],S,'lowest-common-ancestor-of-a-binary-tree','_-QH2_BNZDY','lca-of-two-nodes-in-a-binary-tree',['Return non-null child if one is null','If both non-null, current root is LCA'],5,10,58.7,25),
  p(228,'Right Side View','Medium','Binary Tree','BFS',[C.amz,C.ms,C.goog,C.fb],S,'binary-tree-right-side-view','d7y3x0kXuvU','right-view-of-binary-tree',['BFS: last element at each level','Or DFS: visit right subtree first'],4,8,61.5,20),
  p(229,'Zigzag Level Order Traversal','Medium','Binary Tree','BFS',[C.amz,C.ms,C.goog,C.adobe],S,'binary-tree-zigzag-level-order-traversal','B-HKVs7yGLo',null,['BFS with direction flag','Add elements forward or reverse based on level'],4,7,54.8,20),
  p(230,'Count Complete Tree Nodes','Medium','Binary Tree','Binary Search',[C.amz,C.goog],S,'count-complete-tree-nodes',null,null,['If left height == right height, left subtree is perfect','Binary search on last level'],4,7,62.4,25),
  p(231,'Path Sum','Easy','Binary Tree','DFS',[C.amz,C.ms,C.goog],S,'path-sum',null,null,['DFS: subtract node value from target','Return true if leaf and remaining == 0'],3,7,46.0,15),
  p(232,'Path Sum II','Medium','Binary Tree','DFS',[C.amz,C.ms,C.goog,C.adobe],S,'path-sum-ii',null,null,['DFS with path tracking','Add to result on leaf with target sum'],4,7,56.2,20),
  p(233,'Construct Binary Tree from Preorder and Inorder','Medium','Binary Tree','Divide and Conquer',[C.amz,C.ms,C.goog,C.adobe],S,'construct-binary-tree-from-preorder-and-inorder-traversal','GeltTz3Z1rQ','construct-a-binary-tree-from-inorder-and-preorder-traversal',['Root = preorder[0]','Split inorder at root, recurse on halves'],5,8,60.1,30),
  p(234,'Flatten Binary Tree to Linked List','Medium','Binary Tree','Morris',[C.ms,C.amz,C.adobe],S,'flatten-binary-tree-to-linked-list','rKnD7rJT0x0',null,['Right-threaded: link left subtree predecessor to right','Morris traversal order'],4,7,62.2,25),
  p(235,'Binary Tree Cameras','Hard','Binary Tree','Greedy',[C.amz,C.goog],S,'binary-tree-cameras',null,null,['Bottom-up greedy: place cameras at leaf parents','Three states: needs camera, has camera, covered'],3,6,43.2,40),
  p(236,'Serialize and Deserialize Binary Tree','Hard','Binary Tree','BFS',[C.amz,C.ms,C.goog,C.fb,C.adobe],S,'serialize-and-deserialize-binary-tree','pgE8PvWqCa4','serialize-and-deserialize-binary-tree',['BFS serialization with null markers','Deserialize level by level from queue'],5,9,56.4,40),
  p(237,'Vertical Order Traversal','Hard','Binary Tree','BFS',[C.amz,C.ms,C.goog,C.fb],S,'vertical-order-traversal-of-a-binary-tree','r3BFHsM9n3M','vertical-order-traversal',['BFS with (node, col, row) tuples','Group by column, sort by row then value'],4,7,44.7,35),
  p(238,'Boundary Traversal','Medium','Binary Tree','DFS',[C.amz,C.ms,C.goog,C.tcs],S,null,null,null,['Collect: left boundary, leaves, right boundary','Process each part separately'],4,7,40.0,30),
  p(239,'Morris Traversal','Medium','Binary Tree','Threaded',[C.amz,C.goog,C.ms],SS,null,null,null,['Temporarily thread right pointer to inorder successor','O(1) space traversal'],4,7,50.0,35),
  p(240,'Burn a Binary Tree','Hard','Binary Tree','BFS',[C.amz,C.ms,C.goog,C.flip],SS,null,null,null,['Map parent pointers, BFS from target node','Count levels until all nodes visited'],4,7,50.0,40),
  p(241,'Children Sum Property','Medium','Binary Tree','DFS',[C.amz],SS,null,null,null,['Change values to make children sum equal parent','Process top-down and bottom-up'],3,6,50.0,25),
  p(242,'All Nodes Distance K in Binary Tree','Medium','Binary Tree','BFS',[C.amz,C.goog,C.ms],S,'all-nodes-distance-k-in-binary-tree',null,null,['Build parent map, BFS from target','Track distance and visited nodes'],4,7,62.5,30),
  p(243,'Distribute Coins in Binary Tree','Medium','Binary Tree','DFS',[C.goog,C.amz],S,'distribute-coins-in-binary-tree',null,null,['Excess coins flow up or down','Moves = sum of absolute excesses at each edge'],3,6,74.7,25),
  p(244,'Binary Tree Pruning','Medium','Binary Tree','DFS',[C.amz],S,'binary-tree-pruning',null,null,['Post-order: prune subtrees not containing 1','Return null if node is 0 and both children pruned'],3,6,83.2,20),
  p(245,'Count Good Nodes in Binary Tree','Medium','Binary Tree','DFS',[C.goog,C.amz],S,'count-good-nodes-in-binary-tree',null,null,['DFS tracking max value on path from root','Node is good if its value >= max on path'],3,6,73.2,20),

  // ═══════════════════════════════════════════════════════
  // BST  (246 – 265)
  // ═══════════════════════════════════════════════════════
  p(246,'Validate Binary Search Tree','Medium','BST','DFS',[C.amz,C.ms,C.goog,C.adobe],S,'validate-binary-search-tree','s6ATlbH33mQ','validate-binary-search-tree',['Pass min/max bounds at each node','Or inorder traversal should be strictly increasing'],5,9,32.4,20),
  p(247,'Search in a Binary Search Tree','Easy','BST','DFS',[C.amz,C.ms],S,'search-in-a-binary-search-tree',null,null,['Compare with root, go left or right','O(h) time where h is height'],3,7,79.2,10),
  p(248,'Insert into a BST','Medium','BST','DFS',[C.amz,C.ms,C.goog],S,'insert-into-a-binary-search-tree',null,null,['Find correct leaf position recursively','Link new node at correct position'],3,7,74.8,15),
  p(249,'Delete Node in a BST','Medium','BST','DFS',[C.amz,C.ms,C.goog],S,'delete-node-in-a-bst',null,null,['Three cases: leaf, one child, two children','Replace with inorder successor for two children'],4,7,50.3,25),
  p(250,'Lowest Common Ancestor of BST','Medium','BST','DFS',[C.amz,C.ms,C.goog,C.fb,C.adobe],S,'lowest-common-ancestor-of-a-binary-search-tree','V5NgSP3c5s4','lowest-common-ancestor-in-bst',['If both smaller, go left; both larger, go right','Otherwise current node is LCA'],5,9,61.8,15),
  p(251,'Kth Smallest Element in BST','Medium','BST','Inorder',[C.amz,C.ms,C.goog,C.adobe],S,'kth-smallest-element-in-a-bst','9TJl5WpEg38','kth-largest-element-in-bst',['Inorder traversal gives sorted order','Kth element in inorder = answer'],5,9,70.6,20),
  p(252,'Inorder Successor in BST','Medium','BST','DFS',[C.amz,C.ms,C.goog,C.adobe,C.fb],S,'inorder-successor-in-bst',null,null,['If right child exists, find leftmost of right subtree','Else track last node where we went left'],4,8,50.0,20),
  p(253,'Balance a BST','Medium','BST','DFS',[C.amz,C.ms],S,'balance-a-bst',null,null,['Inorder traversal gives sorted array','Build balanced BST from sorted array'],3,6,80.3,25),
  p(254,'Floor in BST','Medium','BST','DFS',[C.amz,C.ms,C.goog,C.adobe,C.flip],SS,null,null,null,['Go right if node <= key, track as candidate','Go left if node > key'],4,7,50.0,20),
  p(255,'Ceil in BST','Medium','BST','DFS',[C.amz,C.ms,C.goog,C.adobe,C.flip],SS,null,null,null,['Go left if node >= key, track as candidate','Go right if node < key'],4,7,50.0,20),
  p(256,'Two Sum IV - Input is a BST','Easy','BST','HashSet',[C.amz,C.goog],S,'two-sum-iv-input-is-a-bst',null,null,['DFS with HashSet of complements','Or inorder traversal + two pointer'],3,6,58.8,15),
  p(257,'BST Iterator','Medium','BST','Stack',[C.amz,C.ms,C.goog,C.fb],S,'binary-search-tree-iterator',null,null,['Controlled inorder traversal with stack','Push all left nodes initially'],4,7,69.4,25),
  p(258,'Recover Binary Search Tree','Hard','BST','Morris',[C.amz,C.ms,C.goog],S,'recover-binary-search-tree',null,null,['Find two swapped nodes in inorder traversal','Morris traversal for O(1) space'],4,7,50.5,40),
  p(259,'Unique Binary Search Trees','Medium','BST','DP',[C.amz,C.ms,C.goog],S,'unique-binary-search-trees',null,null,['Catalan number formula','dp[i] = sum of dp[j-1]*dp[i-j] for j in 1..i'],4,7,59.9,25),
  p(260,'Construct BST from Preorder','Medium','BST','DFS',[C.amz,C.ms,C.goog],S,'construct-binary-search-tree-from-preorder-traversal',null,null,['Insert preorder elements one by one','Or use bounds to determine subtrees recursively'],4,7,80.5,20),
  p(261,'Largest BST Subtree','Medium','BST','DFS',[C.amz,C.ms],S,'largest-bst-subtree',null,null,['Bottom-up: return (isBST, size, min, max)','Track largest BST size seen'],3,6,33.0,30),
  p(262,'Count of Smaller Numbers After Self','Hard','BST','Augmented BST',[C.amz,C.goog],S,'count-of-smaller-numbers-after-self',null,null,['Augmented BST with subtree count','Process from right to left'],3,6,42.0,45),
  p(263,'All Elements in Two BSTs','Medium','BST','Inorder',[C.amz,C.goog],S,'all-elements-in-two-binary-search-trees',null,null,['Inorder both trees, merge sorted lists','Linear merge of two sorted arrays'],3,5,78.7,20),
  p(264,'Sum of k-th Smallest Elements','Medium','BST','DFS',[C.amz,C.ms],S,'sum-of-nodes-with-even-valued-grandparent',null,null,['DFS tracking grandparent and parent','Add value if grandparent is even'],2,5,86.0,20),
  p(265,'Minimum Absolute Difference in BST','Easy','BST','Inorder',[C.amz,C.goog],S,'minimum-absolute-difference-in-bst',null,null,['Inorder traversal gives sorted values','Track min difference between consecutive'],3,6,56.1,15),

  // ═══════════════════════════════════════════════════════
  // HEAP & PRIORITY QUEUE  (266 – 280)
  // ═══════════════════════════════════════════════════════
  p(266,'Kth Largest Element in Stream','Easy','Heap','Design',[C.amz,C.ms,C.goog,C.fb],S,'kth-largest-element-in-a-stream',null,null,['Min-heap of size k','When heap exceeds k, remove minimum'],4,8,57.1,20),
  p(267,'Find Median from Data Stream','Hard','Heap','Design',[C.amz,C.ms,C.goog,C.fb,C.flip],S,'find-median-from-data-stream','yx9zd-R1RFo','find-median-from-data-stream',['Max-heap for lower half, min-heap for upper half','Rebalance to keep sizes equal'],5,9,50.6,35),
  p(268,'Top K Frequent Elements','Medium','Heap','Hashing',[C.amz,C.ms,C.goog,C.fb,C.adobe],S,'top-k-frequent-elements','Wh57y6cRuLI','top-k-frequent-elements',['Frequency map + min-heap of size k','Or bucket sort by frequency'],5,9,64.5,25),
  p(269,'Merge K Sorted Arrays','Hard','Heap','Divide and Conquer',[C.amz,C.ms,C.goog,C.flip],S,'merge-k-sorted-lists','q5a5OAd47GE','merge-k-sorted-arrays',['Min-heap with (value, arrayIndex, elementIndex)','O(N log K) time'],5,9,50.0,40),
  p(270,'K Closest Points to Origin','Medium','Heap','Math',[C.amz,C.ms,C.goog,C.fb],S,'k-closest-points-to-origin',null,null,['Max-heap of size k, evict farthest','Or QuickSelect for O(n) average'],4,8,66.1,20),
  p(271,'Reorganize String','Medium','Heap','Greedy',[C.amz,C.goog,C.ms],S,'reorganize-string',null,null,['Max-heap of character frequencies','Always place most frequent next'],4,7,54.4,25),
  p(272,'Task Scheduler','Medium','Heap','Greedy',[C.amz,C.ms,C.goog,C.fb],S,'task-scheduler','s8p_-9TNNsg',null,['Max-heap + cooldown queue','Idle when no tasks available in cooldown'],4,8,57.8,30),
  p(273,'Minimum Cost to Connect Sticks','Medium','Heap','Greedy',[C.amz,C.goog],S,'minimum-cost-to-connect-sticks',null,null,['Min-heap: always merge two smallest','Cost = total of all intermediate merges'],3,7,62.2,20),
  p(274,'Find K Pairs with Smallest Sums','Medium','Heap','Array',[C.amz,C.goog,C.ms],S,'find-k-pairs-with-smallest-sums',null,null,['Min-heap initialized with (nums1[i], nums2[0])','For each popped pair, push (nums1[i], nums2[j+1])'],3,6,39.5,30),
  p(275,'IPO (Maximize Capital)','Hard','Heap','Greedy',[C.amz,C.goog],S,'ipo',null,null,['Min-heap for projects by capital, max-heap for profit','Each round: move affordable projects to profit heap'],3,5,47.6,40),
  p(276,'Smallest Range Covering Elements from K Lists','Hard','Heap','Sliding Window',[C.amz,C.goog],S,'smallest-range-covering-elements-from-k-lists',null,null,['Min-heap with one element from each list','Slide range maintaining max element'],3,5,58.7,45),
  p(277,'Sliding Window Median','Hard','Heap','Two Heaps',[C.amz,C.goog],S,'sliding-window-median',null,null,['Two heaps like Find Median problem','Handle evictions when element leaves window'],3,5,41.0,45),
  p(278,'Jump Game VI','Medium','Heap','DP',[C.amz,C.goog],S,'jump-game-vi',null,null,['DP with max-heap or deque','dp[i] = nums[i] + max dp in window of k'],3,6,55.1,30),
  p(279,'Maximum Performance of a Team','Hard','Heap','Greedy',[C.amz,C.goog],S,'maximum-performance-of-a-team',null,null,['Sort by efficiency descending','Min-heap tracks k fastest engineers'],3,5,44.1,40),
  p(280,'Ugly Number II','Medium','Heap','DP',[C.amz,C.ms,C.goog],S,'ugly-number-ii',null,null,['Three pointers for multiples of 2, 3, 5','Or min-heap approach'],3,6,46.3,25),

  // ═══════════════════════════════════════════════════════
  // HASHMAP  (281 – 295)
  // ═══════════════════════════════════════════════════════
  p(281,'Two Sum (HashMap)','Easy','HashMap','Array',[C.amz,C.goog,C.ms],S,'two-sum','dRUpbt8vHpo',null,['Store complement in HashMap','Return indices when match found'],5,10,49.1,10),
  p(282,'Happy Number','Easy','HashMap','Math',[C.amz,C.ms,C.goog],S,'happy-number',null,null,['HashSet to detect cycle','Or Floyd\'s cycle detection'],3,6,53.5,10),
  p(283,'Isomorphic Strings','Easy','HashMap','String',[C.amz,C.ms],S,'isomorphic-strings',null,null,['Two maps for s→t and t→s','Check bijection at each step'],3,6,43.0,10),
  p(284,'Word Pattern','Easy','HashMap','String',[C.amz,C.goog],S,'word-pattern',null,null,['Map pattern char to word and word to char','Check bijection'],3,6,40.5,10),
  p(285,'Ransom Note','Easy','HashMap','String',[C.amz,C.goog,C.ms],S,'ransom-note',null,null,['Count magazine characters','Check if ransom note can be covered'],3,6,57.6,10),
  p(286,'Intersection of Two Arrays','Easy','HashMap','HashSet',[C.amz,C.ms,C.goog],S,'intersection-of-two-arrays',null,null,['HashSet of first array','Iterate second, add to result if in set'],3,6,69.7,10),
  p(287,'Contains Duplicate II','Easy','HashMap','Sliding Window',[C.amz,C.ms],S,'contains-duplicate-ii',null,null,['HashMap of index for each value','Check if previous index within k'],3,6,43.2,10),
  p(288,'Four Sum II','Medium','HashMap','Divide',[C.amz,C.goog],S,'4sum-ii',null,null,['Map of all a+b sums','Count pairs where -(c+d) exists in map'],3,6,56.8,20),
  p(289,'Longest Arithmetic Subsequence','Medium','HashMap','DP',[C.amz,C.goog,C.ms],S,'longest-arithmetic-subsequence',null,null,['dp[i][d] = length at index i with difference d','HashMap at each index for differences'],3,6,39.8,30),
  p(290,'Contiguous Array','Medium','HashMap','Prefix Sum',[C.amz,C.ms,C.goog,C.fb],S,'contiguous-array',null,null,['Replace 0s with -1s, find longest zero-sum subarray','Map prefix sum to first index seen'],4,7,47.3,20),
  p(291,'Max Points on a Line','Hard','HashMap','Math',[C.amz,C.goog,C.ms],S,'max-points-on-a-line',null,null,['For each pair, compute slope as reduced fraction','Count maximum collinear points per anchor'],3,5,26.1,40),
  p(292,'Encode and Decode TinyURL','Medium','HashMap','Design',[C.amz,C.goog,C.ms],S,'encode-and-decode-tinyurl',null,null,['HashMap: short code → long URL','Generate random or sequential codes'],3,6,85.7,15),
  p(293,'Design HashMap','Easy','HashMap','Design',[C.amz,C.ms,C.goog],S,'design-hashmap',null,null,['Array of linked lists (chaining)','Handle collisions with separate chaining'],3,6,68.3,20),
  p(294,'Sort Characters By Frequency','Medium','HashMap','Sorting',[C.amz,C.ms,C.goog],S,'sort-characters-by-frequency',null,null,['Frequency map, sort by count descending','Build result string'],3,6,67.9,15),
  p(295,'Longest Palindrome','Easy','HashMap','Greedy',[C.amz,C.ms,C.goog],S,'longest-palindrome',null,null,['Count characters with odd frequency','All even + one odd (if any) go in palindrome'],3,6,53.3,10),

  // ═══════════════════════════════════════════════════════
  // GRAPH  (296 – 325)
  // ═══════════════════════════════════════════════════════
  p(296,'Clone Graph','Medium','Graph','DFS/BFS',[C.amz,C.ms,C.goog,C.fb,C.adobe],S,'clone-graph','f2EALzDcaGo','clone-graph',['HashMap of old→new node','DFS/BFS copying each node and its neighbours'],5,8,54.7,25),
  p(297,'Course Schedule','Medium','Graph','Topological Sort',[C.amz,C.ms,C.goog,C.fb,C.flip],S,'course-schedule','EgI5nU9etnU','course-schedule-i',['Detect cycle in directed graph','Kahn\'s algorithm or DFS coloring'],5,9,45.6,25),
  p(298,'Course Schedule II','Medium','Graph','Topological Sort',[C.amz,C.ms,C.goog,C.fb],S,'course-schedule-ii','rG2-R0-4Vjc','course-schedule-ii',['Topological sort order if no cycle','BFS Kahn\'s with in-degree count'],5,9,47.2,30),
  p(299,'Pacific Atlantic Water Flow','Medium','Graph','BFS',[C.amz,C.goog,C.ms],S,'pacific-atlantic-water-flow',null,null,['Reverse flow: BFS from ocean borders','Intersection of cells reachable from both oceans'],4,7,50.5,30),
  p(300,'Number of Islands','Medium','Graph','DFS/BFS',[C.amz,C.ms,C.goog,C.adobe,C.fb,C.flip],S,'number-of-islands','pV2zvpX_HGs','number-of-islands',['DFS/BFS to sink (mark visited) each island','Count number of DFS calls needed'],5,10,57.5,20),
  p(301,'Surrounded Regions','Medium','Graph','DFS',[C.amz,C.goog,C.ms,C.adobe],S,'surrounded-regions',null,null,['Mark border-connected O\'s as safe','Flip remaining O\'s to X'],4,7,38.9,25),
  p(302,'Rotting Oranges','Medium','Graph','Multi-source BFS',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'rotting-oranges','pUAPn9walE8','rotten-oranges',['Multi-source BFS from all rotten oranges','Track time with BFS levels'],5,9,52.4,25),
  p(303,'Word Ladder','Hard','Graph','BFS',[C.amz,C.ms,C.goog,C.fb,C.flip],S,'word-ladder','h9U1w6fkDgI','word-ladder-i',['BFS: each level changes one character','Bidirectional BFS for optimization'],5,9,35.1,40),
  p(304,'Graph Valid Tree','Medium','Graph','DFS/DSU',[C.amz,C.ms,C.goog,C.fb],S,'graph-valid-tree',null,null,['n-1 edges and fully connected','Check for cycles with DFS or DSU'],4,8,50.0,25),
  p(305,'Number of Connected Components','Medium','Graph','DSU',[C.amz,C.ms,C.goog,C.fb],S,'number-of-connected-components-in-an-undirected-graph',null,null,['DSU: count components with distinct parents','Or DFS counting calls'],4,8,63.3,20),
  p(306,'Cheapest Flights Within K Stops','Medium','Graph','BFS/Bellman-Ford',[C.amz,C.ms,C.goog,C.flip],S,'cheapest-flights-within-k-stops',null,null,['Modified BFS/Bellman-Ford with relaxation limit k','Use DP with k as dimension'],4,7,40.6,30),
  p(307,'Network Delay Time','Medium','Graph','Dijkstra',[C.amz,C.ms,C.goog],S,'network-delay-time','EaphyqKK4PI','network-delay-time',['Dijkstra from source node k','Maximum shortest path = answer'],4,8,51.6,30),
  p(308,'Find the City With Smallest Number of Neighbours','Medium','Graph','Floyd-Warshall',[C.amz,C.ms,C.goog],S,'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance',null,null,['Floyd-Warshall for all-pairs shortest paths','Count cities within threshold for each'],4,7,59.3,30),
  p(309,'Minimum Spanning Tree (Kruskal)','Medium','Graph','DSU',[C.amz,C.ms,C.goog,C.flip],SS,null,null,null,['Sort edges by weight','Add edge if it doesn\'t form a cycle (DSU)'],5,8,50.0,30),
  p(310,'Minimum Spanning Tree (Prim)','Medium','Graph','Greedy',[C.amz,C.ms,C.goog],SS,null,null,null,['Min-heap: pick cheapest edge to unvisited vertex','Greedy expansion from source'],5,8,50.0,30),
  p(311,'Is Graph Bipartite?','Medium','Graph','BFS/DFS',[C.amz,C.ms,C.goog,C.fb],S,'is-graph-bipartite',null,null,['2-color BFS/DFS','If adjacent nodes same color → not bipartite'],4,7,51.3,25),
  p(312,'Eventual Safe States','Medium','Graph','DFS',[C.amz,C.goog],S,'find-eventual-safe-states',null,null,['Reverse graph edges','Topological sort: terminal nodes are safe'],4,7,53.2,30),
  p(313,'Alien Dictionary','Hard','Graph','Topological Sort',[C.amz,C.ms,C.goog,C.fb,C.flip],S,'alien-dictionary',null,null,['Build graph from adjacent word comparisons','Topological sort gives alien order'],5,9,35.1,40),
  p(314,'Accounts Merge','Medium','Graph','DSU',[C.amz,C.ms,C.goog,C.fb],S,'accounts-merge',null,null,['DSU by email','Group emails by root, sort each group'],4,7,56.9,35),
  p(315,'Making a Large Island','Hard','Graph','DFS',[C.amz,C.goog],S,'making-a-large-island',null,null,['Label islands and track sizes','For each 0, try flipping and compute max island'],3,6,50.3,40),
  p(316,'Shortest Bridge','Medium','Graph','BFS+DFS',[C.amz,C.goog],S,'shortest-bridge',null,null,['DFS to find first island, BFS to expand to second','Count BFS levels as bridge length'],3,6,53.9,35),
  p(317,'Minimum Jumps to Reach Home','Medium','Graph','BFS',[C.amz,C.goog],S,'minimum-jumps-to-reach-home',null,null,['BFS with state (position, came from left/right)','Track forbidden positions'],3,5,27.4,35),
  p(318,'Detect Cycle in Directed Graph','Medium','Graph','DFS',[C.amz,C.ms,C.goog,C.tcs,C.infy],SS,null,null,null,['DFS 3-color: white/gray/black','Gray to gray edge = cycle'],5,9,50.0,25),
  p(319,'Detect Cycle in Undirected Graph','Medium','Graph','DFS/DSU',[C.amz,C.ms,C.goog,C.tcs,C.infy],SS,null,null,null,['DFS with parent tracking','Or DSU: cycle if same component'],5,9,50.0,25),
  p(320,'Bridges in Graph','Hard','Graph','DFS',[C.amz,C.goog,C.ms],S,'critical-connections-in-a-network',null,null,['Tarjan\'s algorithm','Bridge: low[v] > disc[u]'],4,7,53.5,40),
  p(321,'Articulation Points','Hard','Graph','DFS',[C.amz,C.goog],SS,null,null,null,['Tarjan\'s algorithm','AP: disc[u] <= low[v]'],4,7,50.0,40),
  p(322,'Topological Sort (DFS)','Medium','Graph','DFS',[C.amz,C.ms,C.goog,C.flip,C.tcs],S,null,null,null,['DFS: add to stack on finish','Reverse stack = topological order'],5,8,50.0,25),
  p(323,'Topological Sort (Kahn\'s BFS)','Medium','Graph','BFS',[C.amz,C.ms,C.goog,C.flip,C.tcs],S,null,null,null,['BFS from zero in-degree nodes','Decrement neighbours on dequeue'],5,8,50.0,25),
  p(324,'Bellman-Ford Algorithm','Medium','Graph','DP',[C.amz,C.ms,C.goog],SS,null,null,null,['Relax all edges V-1 times','Detect negative cycles on Vth iteration'],4,7,50.0,30),
  p(325,'Floyd Warshall Algorithm','Medium','Graph','DP',[C.amz,C.ms,C.goog,C.tcs,C.infy],SS,null,null,null,['All pairs shortest paths','O(V^3) DP: dist[i][j] via k'],4,7,50.0,30),

  // ═══════════════════════════════════════════════════════
  // GREEDY  (326 – 345)
  // ═══════════════════════════════════════════════════════
  p(326,'Activity Selection Problem','Easy','Greedy','Intervals',[C.amz,C.goog,C.ms,C.tcs],SS,null,null,null,['Sort by finish time','Select activity if start >= last finish'],4,7,50.0,20),
  p(327,'Fractional Knapsack','Easy','Greedy','Array',[C.amz,C.ms,C.goog,C.tcs,C.infy],SS,null,null,null,['Sort by value/weight ratio descending','Take as much as possible of each item'],4,7,50.0,20),
  p(328,'Job Sequencing with Deadlines','Medium','Greedy','Sorting',[C.amz,C.ms,C.goog,C.tcs],SS,null,null,null,['Sort jobs by profit descending','Schedule each in latest available slot <= deadline'],4,7,50.0,25),
  p(329,'Minimum Number of Platforms','Medium','Greedy','Sorting',[C.amz,C.ms,C.goog,C.flip,C.tcs],SS,null,null,null,['Sort arrivals and departures separately','Count overlapping trains at any time'],5,9,50.0,25),
  p(330,'Lemonade Change','Easy','Greedy','Array',[C.amz],S,'lemonade-change',null,null,['Track count of $5 and $10 bills','Greedily use $10 before $5 for $20 change'],3,6,52.6,10),
  p(331,'Jump Game','Medium','Greedy','Array',[C.amz,C.ms,C.goog,C.flip],S,'jump-game','Bn4aCJpf_I8',null,['Track maximum reachable index','Greedy extension at each step'],4,7,38.4,15),
  p(332,'Gas Station','Medium','Greedy','Array',[C.amz,C.ms,C.goog,C.fb],S,'gas-station','lJwbB7lR-Hg',null,['If total gas < total cost, impossible','Start from index after last failure'],4,7,44.9,25),
  p(333,'Assign Cookies','Easy','Greedy','Sorting',[C.amz],S,'assign-cookies',null,null,['Sort both children and cookies','Greedily satisfy smallest unsatisfied child'],3,5,69.5,10),
  p(334,'Candy','Hard','Greedy','Array',[C.amz,C.ms,C.goog],S,'candy','nqN3nqPqCN0','candy',['Two passes: left-right and right-left','Take max of both values at each position'],4,7,39.8,35),
  p(335,'Non-overlapping Intervals','Medium','Greedy','Sorting',[C.amz,C.ms,C.goog],S,'non-overlapping-intervals',null,null,['Sort by end time, greedy selection','Minimum removals = total - max non-overlapping'],4,7,51.5,20),
  p(336,'Minimum Arrows to Burst Balloons','Medium','Greedy','Intervals',[C.amz,C.ms,C.goog],S,'minimum-number-of-arrows-to-burst-balloons',null,null,['Sort by end coordinate','Shoot at end of first balloon in group'],4,7,53.9,25),
  p(337,'Partition Labels','Medium','Greedy','Array',[C.amz,C.goog],S,'partition-labels',null,null,['Find last occurrence of each character','Extend current partition end'],4,7,79.3,20),
  p(338,'Hand of Straights','Medium','Greedy','HashMap',[C.amz,C.goog,C.ms],S,'hand-of-straights',null,null,['Sort and greedily form groups from smallest','Use frequency map, decrement for each group'],3,6,54.6,25),
  p(339,'Minimum Cost to Hire K Workers','Hard','Greedy','Heap',[C.amz,C.goog,C.fb],S,'minimum-cost-to-hire-k-workers',null,null,['Sort by quality/wage ratio','Use max-heap tracking top k qualities'],3,5,54.1,45),
  p(340,'Best Time to Buy and Sell Stock with Cooldown','Medium','Greedy','DP',[C.amz,C.ms,C.goog,C.adobe],S,'best-time-to-buy-and-sell-stock-with-cooldown',null,null,['Three states: held, sold, rest','Transitions between states'],4,7,54.0,30),
  p(341,'Maximize Sum of Array after K Negations','Easy','Greedy','Sorting',[C.amz,C.goog],S,'maximize-sum-of-array-after-k-negations',null,null,['Sort, negate negatives from smallest','If k still remains, negate min absolute repeatedly'],3,5,51.0,15),
  p(342,'Minimum Number of Refueling Stops','Hard','Greedy','Heap',[C.amz,C.goog],S,'minimum-number-of-refueling-stops',null,null,['Greedy: use max-heap of passed stations','Refuel when tank runs out'],3,5,39.3,40),
  p(343,'Two City Scheduling','Medium','Greedy','Sorting',[C.amz,C.goog],S,'two-city-scheduling',null,null,['Sort by cost difference: going to A vs B','Send n/2 cheapest to A'],3,6,65.1,20),
  p(344,'Queue Reconstruction by Height','Medium','Greedy','Sorting',[C.amz,C.goog],S,'queue-reconstruction-by-height',null,null,['Sort by height desc, then k asc','Insert each person at index k'],3,6,71.8,25),
  p(345,'Meeting Rooms','Easy','Greedy','Sorting',[C.amz,C.ms,C.goog,C.fb],S,'meeting-rooms',null,null,['Sort by start time','Check if any consecutive meetings overlap'],4,7,56.3,15),

  // ═══════════════════════════════════════════════════════
  // DYNAMIC PROGRAMMING  (346 – 395)
  // ═══════════════════════════════════════════════════════
  p(346,'0/1 Knapsack','Medium','Dynamic Programming','Classic DP',[C.amz,C.ms,C.goog,C.adobe,C.flip,C.tcs],S,null,null,null,['dp[i][w] = max value using first i items with weight limit w','For each item: take or skip'],5,9,50.0,30),
  p(347,'Subset Sum Problem','Medium','Dynamic Programming','Classic DP',[C.amz,C.ms,C.goog,C.tcs,C.infy],SS,null,null,null,['dp[i][j] = can sum j be achieved with first i elements','Boolean DP'],4,8,50.0,25),
  p(348,'Partition Equal Subset Sum','Medium','Dynamic Programming','Subset Sum',[C.amz,C.ms,C.goog,C.fb,C.flip],S,'partition-equal-subset-sum','IsvocB5BJhw','subset-sum-equal-to-target',['Check if subset sums to total/2','0/1 knapsack variant'],5,9,46.5,30),
  p(349,'Coin Change','Medium','Dynamic Programming','Unbounded Knapsack',[C.amz,C.ms,C.goog,C.adobe,C.flip,C.fb],S,'coin-change','jgiZlGLI9Sg','coin-change-2',['dp[i] = min coins to make amount i','Unbounded: each coin used multiple times'],5,9,41.1,25),
  p(350,'Coin Change II (Number of Ways)','Medium','Dynamic Programming','Unbounded Knapsack',[C.amz,C.ms,C.goog],S,'coin-change-ii',null,null,['dp[i] = number of ways to make amount i','Inner loop for coins'],4,7,62.9,25),
  p(351,'Longest Increasing Subsequence','Medium','Dynamic Programming','Classic DP',[C.amz,C.ms,C.goog,C.fb,C.adobe,C.flip],S,'longest-increasing-subsequence','cjWnW0hdF1Y','longest-increasing-subsequence-dp-3',['dp[i] = LIS ending at index i','O(n log n) with binary search + patience sorting'],5,9,52.2,25),
  p(352,'Longest Common Subsequence','Medium','Dynamic Programming','Classic DP',[C.amz,C.ms,C.goog,C.adobe],S,'longest-common-subsequence','Ua0GhsJSlmU','longest-common-subsequence-dp-26',['If chars match: dp[i][j] = 1 + dp[i-1][j-1]','Else max(dp[i-1][j], dp[i][j-1])'],5,9,45.3,25),
  p(353,'Edit Distance','Hard','Dynamic Programming','Classic DP',[C.amz,C.ms,C.goog,C.fb],S,'edit-distance','fJaXyFTJ4Xk','edit-distance-dp-33',['dp[i][j] = min ops to convert s1[0..i] to s2[0..j]','Insert/delete/replace transitions'],5,9,52.6,35),
  p(354,'Matrix Chain Multiplication','Hard','Dynamic Programming','Interval DP',[C.amz,C.ms,C.goog,C.tcs,C.infy],SS,null,null,null,['dp[i][j] = min cost to multiply matrices i to j','Try all split points k'],4,7,50.0,40),
  p(355,'Minimum Path Sum','Medium','Dynamic Programming','Grid DP',[C.amz,C.ms,C.goog,C.adobe],S,'minimum-path-sum','pGMlyBbNRYA',null,['dp[i][j] = min sum to reach (i,j)','From top or left whichever is smaller'],4,8,60.6,20),
  p(356,'Unique Paths','Medium','Dynamic Programming','Grid DP',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'unique-paths','sdl1ET1gKlc','grid-unique-paths',['dp[i][j] = dp[i-1][j] + dp[i][j-1]','Or combinatorics: C(m+n-2, m-1)'],4,8,63.3,15),
  p(357,'Triangle (Minimum Falling Path)','Medium','Dynamic Programming','Grid DP',[C.amz,C.ms,C.goog],S,'triangle',null,null,['dp[i][j] = min path from bottom to triangle[i][j]','Start from bottom row, process upward'],3,6,53.9,25),
  p(358,'House Robber','Medium','Dynamic Programming','Linear DP',[C.amz,C.ms,C.goog,C.adobe,C.fb],S,'house-robber','73WTZoKHPb4','house-robber-i',['dp[i] = max(dp[i-1], dp[i-2] + nums[i])','Can\'t rob adjacent houses'],5,9,49.7,20),
  p(359,'House Robber II (Circular)','Medium','Dynamic Programming','Linear DP',[C.amz,C.ms,C.goog,C.fb],S,'house-robber-ii',null,null,['Run House Robber on [0..n-2] and [1..n-1]','Take maximum of both'],4,7,41.5,25),
  p(360,'Decode Ways','Medium','Dynamic Programming','Linear DP',[C.amz,C.ms,C.goog,C.fb,C.flip],S,'decode-ways','cQX6NBr18Ow',null,['dp[i] = ways to decode s[0..i]','Add single and double digit transitions'],4,8,31.1,25),
  p(361,'Climbing Stairs','Easy','Dynamic Programming','Linear DP',[C.amz,C.ms,C.goog,C.adobe,C.flip],S,'climbing-stairs','Y0lT9Fck7qI','climbing-stairs-dp-1',['dp[i] = dp[i-1] + dp[i-2] (Fibonacci)','Base: dp[1]=1, dp[2]=2'],5,9,51.4,10),
  p(362,'Longest Palindromic Subsequence','Medium','Dynamic Programming','Interval DP',[C.amz,C.ms,C.goog,C.adobe],S,'longest-palindromic-subsequence',null,null,['LCS of string with its reverse','Or expand interval DP'],4,7,59.9,30),
  p(363,'Palindromic Substrings Count','Medium','Dynamic Programming','Expand',[C.amz,C.ms,C.goog],S,'palindromic-substrings','4RACzI5-Lus',null,['Expand from each centre','Count all palindromic substrings'],4,7,68.1,20),
  p(364,'Word Break','Medium','Dynamic Programming','String DP',[C.amz,C.ms,C.goog,C.fb,C.adobe,C.flip],S,'word-break','Sx8eBdhV9wM','word-break-problem-using-dynamic-programming',['dp[i] = true if s[0..i] segmentable','Check all substrings ending at i'],5,9,45.4,25),
  p(365,'Egg Drop Problem','Hard','Dynamic Programming','Classic DP',[C.amz,C.ms,C.goog,C.fb],S,'super-egg-drop',null,null,['Binary search on number of floors to check','dp[m][k] = max floors checkable with m moves and k eggs'],4,7,27.4,45),
  p(366,'Burst Balloons','Hard','Dynamic Programming','Interval DP',[C.amz,C.goog,C.ms,C.fb],S,'burst-balloons',null,null,['Think of last balloon to burst in range','dp[i][j] = max coins bursting all in (i,j)'],4,7,56.1,45),
  p(367,'Best Time to Buy and Sell Stock III','Hard','Dynamic Programming','State DP',[C.amz,C.ms,C.goog],S,'best-time-to-buy-and-sell-stock-iii',null,null,['Track 4 states: buy1, sell1, buy2, sell2','Update in one pass'],4,7,45.6,35),
  p(368,'Best Time to Buy and Sell Stock IV','Hard','Dynamic Programming','State DP',[C.amz,C.ms,C.goog],S,'best-time-to-buy-and-sell-stock-iv',null,null,['Generalise k transactions to k=2k state pairs','DP with transaction count'],4,7,34.1,40),
  p(369,'Dungeon Game','Hard','Dynamic Programming','Grid DP',[C.amz,C.ms,C.goog],S,'dungeon-game',null,null,['Bottom-right to top-left DP','At each cell: min health = max(1, min(down, right) - value)'],3,6,36.8,35),
  p(370,'Maximal Square','Medium','Dynamic Programming','Grid DP',[C.amz,C.ms,C.goog,C.adobe,C.fb],S,'maximal-square','Yt8J5-TBxG8','maximum-square-area-in-matrix',['dp[i][j] = side of largest square ending at (i,j)','min(top, left, top-left) + 1'],5,8,44.5,25),
  p(371,'Cherry Pickup II','Hard','Dynamic Programming','Grid DP',[C.amz,C.goog],S,'cherry-pickup-ii',null,null,['Two robots simultaneously, 3D DP','dp[row][col1][col2] = max cherries'],3,5,67.8,45),
  p(372,'Count Vowels Permutation','Hard','Dynamic Programming','Linear DP',[C.amz,C.goog],S,'count-vowels-permutation',null,null,['Track count of strings ending with each vowel','Define valid transitions between vowels'],3,5,68.9,30),
  p(373,'Painting the Fence','Medium','Dynamic Programming','Linear DP',[C.amz,C.ms,C.goog,C.tcs],SS,null,null,null,['same[i] = (k-1)*diff[i-1], diff[i] = (k-1)*(same[i-1]+diff[i-1])','No more than 2 adjacent same color'],3,6,50.0,25),
  p(374,'Rod Cutting Problem','Medium','Dynamic Programming','Unbounded Knapsack',[C.amz,C.ms,C.tcs,C.infy],SS,null,null,null,['Unbounded knapsack where weight = length, value = price','dp[i] = max revenue cutting rod of length i'],4,7,50.0,25),
  p(375,'Matrix DP (Paths with Obstacles)','Medium','Dynamic Programming','Grid DP',[C.amz,C.ms,C.goog],S,'unique-paths-ii',null,null,['dp[i][j] = 0 if obstacle, else dp[i-1][j]+dp[i][j-1]','Handle edge cases for first row and column'],3,6,38.5,20),
  p(376,'Number of Dice Rolls with Target Sum','Medium','Dynamic Programming','Linear DP',[C.amz,C.goog],S,'number-of-dice-rolls-with-target-sum',null,null,['dp[i][j] = ways to get sum j with i dice','Inner loop for face values'],3,6,45.6,25),
  p(377,'Minimum Cost for Tickets','Medium','Dynamic Programming','Linear DP',[C.amz,C.goog,C.ms],S,'minimum-cost-for-tickets',null,null,['dp[i] = min cost to cover days 0..i','Only update on travel days'],3,6,64.5,25),
  p(378,'Wildcard Matching','Hard','Dynamic Programming','String DP',[C.amz,C.ms,C.goog],S,'wildcard-matching','NRlZbuMQikw',null,['dp[i][j] = does p[0..j] match s[0..i]','* matches zero or more characters'],4,7,27.7,40),
  p(379,'Regular Expression Matching','Hard','Dynamic Programming','String DP',[C.amz,C.goog,C.fb],S,'regular-expression-matching','HAA6S5e0dog',null,['dp[i][j] = does p[0..j] match s[0..i]','Handle . and * pattern characters'],4,7,28.0,45),
  p(380,'Minimum Falling Path Sum','Medium','Dynamic Programming','Grid DP',[C.amz,C.goog],S,'minimum-falling-path-sum',null,null,['dp[i][j] = min sum path ending at (i,j)','From any of three cells above'],3,6,66.5,20),
  p(381,'Interleaving String','Medium','Dynamic Programming','String DP',[C.amz,C.ms,C.goog],S,'interleaving-string',null,null,['dp[i][j] = can s1[0..i] and s2[0..j] interleave to s3[0..i+j]','Two transitions: take from s1 or s2'],4,7,37.8,30),
  p(382,'Scramble String','Hard','Dynamic Programming','Interval DP',[C.amz,C.goog],S,'scramble-string',null,null,['Memoized recursion: try all split points','Check if two scrambles form target'],3,5,36.3,45),
  p(383,'Distinct Subsequences','Hard','Dynamic Programming','String DP',[C.amz,C.goog,C.ms],S,'distinct-subsequences',null,null,['dp[i][j] = distinct subsequences of s[0..i] matching t[0..j]','If chars match: dp[i][j] = dp[i-1][j-1] + dp[i-1][j]'],4,7,44.2,35),
  p(384,'Arithmetic Slices','Medium','Dynamic Programming','Linear DP',[C.amz,C.goog],S,'arithmetic-slices',null,null,['dp[i] = slices ending at index i','Increment when differences match, add dp[i] to total'],3,5,64.0,20),
  p(385,'Perfect Squares','Medium','Dynamic Programming','Unbounded Knapsack',[C.amz,C.ms,C.goog],S,'perfect-squares','HLZfkozOIGE',null,['dp[i] = min perfect squares summing to i','Unbounded knapsack with squares as items'],4,7,52.4,20),
  p(386,'Minimum ASCII Delete Sum for Two Strings','Medium','Dynamic Programming','String DP',[C.amz,C.goog],S,'minimum-ascii-delete-sum-for-two-strings',null,null,['Similar to LCS but minimize deleted ASCII sum','dp[i][j] = min delete cost to make s1[0..i] == s2[0..j]'],3,6,60.0,30),
  p(387,'Count Square Submatrices with All Ones','Medium','Dynamic Programming','Grid DP',[C.amz,C.goog,C.ms],S,'count-square-submatrices-with-all-ones',null,null,['Similar to Maximal Square DP','Sum of all dp values = total count'],3,6,74.5,20),
  p(388,'Longest Zigzag Subsequence','Medium','Dynamic Programming','Linear DP',[C.amz,C.goog],S,'longest-turbulent-subarray',null,null,['dp[i][0] = zigzag ending with decrease at i','dp[i][1] = zigzag ending with increase at i'],3,6,47.4,25),
  p(389,'Dice Throw','Medium','Dynamic Programming','Linear DP',[C.amz,C.tcs,C.infy],SS,null,null,null,['Count ways to get target sum with n dice of k faces','DP summing over valid face values'],3,6,50.0,25),
  p(390,'Stock Buy Sell with Transaction Fee','Medium','Dynamic Programming','State DP',[C.amz,C.goog,C.ms],S,'best-time-to-buy-and-sell-stock-with-transaction-fee',null,null,['Two states: holding and not holding stock','Update states on each day'],4,7,67.3,25),
  p(391,'Longest Bitonic Subsequence','Medium','Dynamic Programming','Linear DP',[C.amz,C.ms,C.goog,C.tcs],SS,null,null,null,['LIS from left and LIS from right','Longest bitonic = LIS[i] + LDS[i] - 1'],3,6,50.0,30),
  p(392,'Count of Subset Sum with Difference','Medium','Dynamic Programming','Subset Sum',[C.amz,C.ms,C.tcs,C.infy],SS,null,null,null,['Target = (sum + diff) / 2','Count subsets with that target sum'],3,6,50.0,25),
  p(393,'Minimum Insertions to Make String Palindrome','Medium','Dynamic Programming','String DP',[C.amz,C.goog],S,'minimum-insertion-steps-to-make-a-string-palindrome',null,null,['Length - LPS length gives minimum insertions','LPS = Longest Palindromic Subsequence'],4,7,64.4,30),
  p(394,'Boolean Parenthesization','Hard','Dynamic Programming','Interval DP',[C.amz,C.ms,C.goog,C.tcs,C.infy],SS,null,null,null,['dp[i][j][true/false] = ways to parenthesize to get result','Try all split points'],3,6,50.0,45),
  p(395,'Frog Jump','Hard','Dynamic Programming','Set DP',[C.amz,C.goog,C.ms],S,'frog-jump',null,null,['HashMap<stone, Set<jumps from here>>','Can reach next if k-1, k, or k+1 in allowed jumps'],3,6,40.4,40),

  // ═══════════════════════════════════════════════════════
  // TRIE  (396 – 405)
  // ═══════════════════════════════════════════════════════
  p(396,'Implement Trie (Prefix Tree)','Medium','Trie','Design',[C.amz,C.ms,C.goog,C.adobe,C.fb],S,'implement-trie-prefix-tree','oobqoCJlHA0','implement-trie-prefix-tree',['TrieNode with children[26] and isEnd flag','insert, search, startsWith in O(L) time'],5,9,62.1,30),
  p(397,'Search Suggestions System','Medium','Trie','String',[C.amz,C.ms,C.goog],S,'search-suggestions-system','A9bDEPrjSS8',null,['Trie insertion of all products','For each prefix, DFS to find 3 lexicographic suggestions'],4,7,75.3,35),
  p(398,'Word Search II','Hard','Trie','Backtracking',[C.amz,C.goog,C.ms,C.fb],S,'word-search-ii',null,null,['Build Trie from word list','DFS on board pruning with Trie'],4,7,36.6,50),
  p(399,'Replace Words','Medium','Trie','String',[C.amz,C.ms,C.goog],S,'replace-words',null,null,['Build Trie from dictionary roots','Replace each word with shortest Trie prefix found'],3,6,68.4,25),
  p(400,'Maximum XOR of Two Numbers in an Array','Medium','Trie','Bit Manipulation',[C.amz,C.goog,C.ms],S,'maximum-xor-of-two-numbers-in-an-array',null,null,['Build Trie of binary representations','For each number, greedily pick opposite bit'],4,7,54.2,30),
  p(401,'Word Dictionary with Wildcards','Medium','Trie','DFS',[C.amz,C.ms,C.goog,C.fb],S,'design-add-and-search-words-data-structure',null,null,['Trie with DFS for \'.\' wildcard','Recurse into all children for wildcard'],4,7,43.2,30),
  p(402,'Longest Word in Dictionary','Medium','Trie','String',[C.amz,C.goog],S,'longest-word-in-dictionary',null,null,['Sort + HashSet approach, or Trie','Valid word: all prefixes must exist in Trie'],3,6,51.7,20),
  p(403,'Count Distinct Substrings','Medium','Trie','String',[C.amz,C.goog,C.ms],SS,null,null,null,['Insert every suffix into Trie','Count total nodes inserted (excluding root)'],4,7,50.0,30),
  p(404,'Complete String (All Prefixes Exist)','Medium','Trie','String',[C.amz,C.goog],SS,null,null,null,['Build Trie, check if all prefixes of word are marked','Track end-of-word at each node'],3,6,50.0,25),
  p(405,'Sum of Prefix Scores of Strings','Hard','Trie','String',[C.amz,C.goog],S,'sum-of-prefix-scores-of-strings',null,null,['Build Trie counting frequency at each node','For each string, sum up counts along its Trie path'],3,5,54.3,35),

  // ═══════════════════════════════════════════════════════
  // BIT MANIPULATION  (406 – 420)
  // ═══════════════════════════════════════════════════════
  p(406,'Single Number','Easy','Bit Manipulation','XOR',[C.amz,C.ms,C.goog,C.adobe],S,'single-number','qMPX-dtae4c','single-number',['XOR all elements','Pairs cancel out, single remains'],4,8,70.4,10),
  p(407,'Single Number II (Appears 3 Times)','Medium','Bit Manipulation','Bit Counting',[C.amz,C.ms,C.goog],S,'single-number-ii','cOFgxsE9yyY',null,['Count bits modulo 3','Or use two variables to track ones and twos'],4,7,59.4,25),
  p(408,'Single Number III (Two Single Numbers)','Medium','Bit Manipulation','XOR',[C.amz,C.ms],S,'single-number-iii',null,null,['XOR all: x XOR y where x,y are singles','Use differing bit to separate into two groups'],4,7,67.0,25),
  p(409,'Number of 1 Bits (Hamming Weight)','Easy','Bit Manipulation','Counting',[C.amz,C.ms,C.goog],S,'number-of-1-bits','5Xykvo8YXkA',null,['n & (n-1) removes rightmost set bit','Count iterations until n == 0'],3,7,67.3,10),
  p(410,'Counting Bits','Easy','Bit Manipulation','DP',[C.amz,C.ms,C.goog],S,'counting-bits',null,null,['dp[i] = dp[i >> 1] + (i & 1)','Use DP with bit shift trick'],3,7,74.8,10),
  p(411,'Reverse Bits','Easy','Bit Manipulation','Bit Shifting',[C.amz,C.ms,C.goog,C.adobe],S,'reverse-bits',null,null,['Shift result left, add LSB of n','Shift n right, repeat 32 times'],3,7,56.0,10),
  p(412,'Power of Two','Easy','Bit Manipulation','Math',[C.amz,C.ms,C.goog],S,'power-of-two',null,null,['n & (n-1) == 0 for powers of 2','Also n > 0'],3,6,45.7,5),
  p(413,'Missing Number','Easy','Bit Manipulation','XOR',[C.amz,C.ms,C.goog],S,'missing-number','1tRmdFcn6LQ','missing-number',['XOR all nums and all indices 0..n','Or sum formula: n*(n+1)/2 - sum'],4,7,65.4,10),
  p(414,'Find the Duplicate Number','Medium','Bit Manipulation','Array',[C.amz,C.ms,C.goog],S,'find-the-duplicate-number','wjYnZCs803c',null,['Count bits in original vs 1..n to find excess bit','Or Floyd\'s cycle detection'],4,7,58.9,25),
  p(415,'XOR Queries of a Subarray','Medium','Bit Manipulation','Prefix XOR',[C.amz,C.goog],S,'xor-queries-of-a-subarray',null,null,['Prefix XOR array: prefix[r] XOR prefix[l-1]','O(1) per query'],3,6,74.4,15),
  p(416,'Maximum AND Value','Hard','Bit Manipulation','Greedy',[C.amz,C.goog],SS,null,null,null,['Greedily set bits from MSB to LSB','Check if k numbers have that bit set'],3,6,50.0,30),
  p(417,'Total Hamming Distance','Medium','Bit Manipulation','Counting',[C.amz,C.goog],S,'total-hamming-distance',null,null,['For each bit position: count(ones) * count(zeros)','Sum contributions from all 32 bit positions'],3,6,54.0,20),
  p(418,'Bitwise AND of Numbers Range','Medium','Bit Manipulation','Bit Shifting',[C.amz,C.ms],S,'bitwise-and-of-numbers-range',null,null,['Shift both right until equal','Common prefix of binary representations'],3,6,41.8,15),
  p(419,'Minimum Bit Flips to Convert Number','Easy','Bit Manipulation','XOR',[C.amz,C.goog],S,'minimum-bit-flips-to-convert-number',null,null,['Count set bits in start XOR goal','Each set bit = one flip needed'],2,5,81.9,5),
  p(420,'Sum of Two Integers Without + Operator','Medium','Bit Manipulation','XOR',[C.amz,C.ms,C.goog,C.adobe,C.fb],S,'sum-of-two-integers',null,null,['a XOR b = sum without carry','a AND b shifted left = carry','Repeat until no carry'],4,7,50.7,20),

  // ═══════════════════════════════════════════════════════
  // SEGMENT TREE  (421 – 430)
  // ═══════════════════════════════════════════════════════
  p(421,'Range Sum Query (Segment Tree)','Medium','Segment Tree','Classic',[C.amz,C.ms,C.goog,C.flip],S,'range-sum-query-mutable',null,null,['Build segment tree with sums','O(log n) point update and range query'],4,7,38.8,30),
  p(422,'Count of Range Sum','Hard','Segment Tree','Classic',[C.amz,C.goog],S,'count-of-range-sum',null,null,['Segment tree or merge sort on prefix sums','Count valid (i,j) pairs'],3,5,36.3,45),
  p(423,'Range Minimum Query','Medium','Segment Tree','Classic',[C.amz,C.ms,C.goog],SS,null,null,null,['Segment tree with minimum at each node','Point update, range min query in O(log n)'],4,7,50.0,30),
  p(424,'Lazy Propagation in Segment Tree','Hard','Segment Tree','Advanced',[C.amz,C.goog,C.ms],SS,null,null,null,['Postpone updates using lazy tags','Propagate to children when node is accessed'],3,5,50.0,45),
  p(425,'Number of Longest Increasing Subsequences','Medium','Segment Tree','DP',[C.amz,C.goog],S,'number-of-longest-increasing-subsequences',null,null,['DP or segment tree tracking (length, count) pairs','Count subsequences achieving max length'],3,6,44.7,35),
  p(426,'Falling Squares','Hard','Segment Tree','Coordinate Compression',[C.goog,C.fb],S,'falling-squares',null,null,['Segment tree with lazy propagation','Query max height in landing interval'],3,5,44.7,50),
  p(427,'My Calendar II','Medium','Segment Tree','Design',[C.amz,C.goog,C.ms],S,'my-calendar-ii',null,null,['Track single bookings and double bookings','Reject if triple overlap'],3,6,54.4,30),
  p(428,'Rectangle Area II','Hard','Segment Tree','Coordinate Compression',[C.goog,C.fb],S,'rectangle-area-ii',null,null,['Coordinate compression + sweep line','Segment tree to track active intervals'],3,5,53.9,50),
  p(429,'Sum of Distances in Tree','Hard','Segment Tree','DFS',[C.amz,C.goog,C.fb],S,'sum-of-distances-in-tree',null,null,['Two-pass DFS to compute distances efficiently','Rerooting technique'],3,5,56.7,45),
  p(430,'Longest Increasing Subarray with Constraint','Hard','Segment Tree','Advanced',[C.amz,C.goog],SS,null,null,null,['Segment tree with coordinate compression','Query max LIS up to certain value minus constraint'],2,4,50.0,50),

  // ═══════════════════════════════════════════════════════
  // DISJOINT SET UNION  (431 – 440)
  // ═══════════════════════════════════════════════════════
  p(431,'Implement DSU (Union-Find)','Medium','Disjoint Set Union','Classic',[C.amz,C.ms,C.goog,C.flip,C.tcs],S,null,null,null,['Path compression in find()','Union by rank in union()'],5,8,50.0,25),
  p(432,'Number of Provinces','Medium','Disjoint Set Union','Graph',[C.amz,C.ms,C.goog,C.fb],S,'number-of-provinces',null,null,['DSU: union cities in same province','Count distinct parents at end'],4,7,67.7,20),
  p(433,'Accounts Merge','Medium','Disjoint Set Union','Graph',[C.amz,C.ms,C.goog,C.fb],S,'accounts-merge',null,null,['DSU emails under same account','Group by root representative'],4,7,56.9,30),
  p(434,'Redundant Connection','Medium','Disjoint Set Union','Graph',[C.amz,C.ms,C.goog],S,'redundant-connection',null,null,['Add edges with DSU','Edge that creates cycle = redundant'],4,7,62.7,20),
  p(435,'Redundant Connection II','Hard','Disjoint Set Union','Graph',[C.amz,C.ms,C.goog],S,'redundant-connection-ii',null,null,['Handle two cases: node with two parents and cycle','DSU-based detection'],3,5,34.5,40),
  p(436,'Satisfiability of Equality Equations','Medium','Disjoint Set Union','Graph',[C.amz,C.goog],S,'satisfiability-of-equality-equations',null,null,['Union all == pairs first','Check if any != pair has same root'],3,6,50.7,20),
  p(437,'Swim in Rising Water','Hard','Disjoint Set Union','BFS',[C.amz,C.goog],S,'swim-in-rising-water',null,null,['Binary search on time + BFS/DFS feasibility check','Or priority queue (Dijkstra-like)'],3,5,60.4,35),
  p(438,'Making a Large Island','Hard','Disjoint Set Union','Grid',[C.amz,C.goog],S,'making-a-large-island',null,null,['Label each island with DSU','For each 0: try connecting to 4 adjacent islands'],3,6,50.3,40),
  p(439,'Most Stones Removed with Same Row or Column','Medium','Disjoint Set Union','Graph',[C.amz,C.goog,C.fb],S,'most-stones-removed-with-same-row-or-column',null,null,['Union stones sharing row/column','Answer = stones - components'],3,5,57.0,30),
  p(440,'Number of Islands II','Hard','Disjoint Set Union','Online',[C.amz,C.goog,C.fb,C.ms],S,'number-of-islands-ii',null,null,['Online DSU: add land cells one by one','Count components after each addition'],4,7,36.2,35),

  // ═══════════════════════════════════════════════════════
  // ADVANCED GRAPHS  (441 – 455)
  // ═══════════════════════════════════════════════════════
  p(441,'Dijkstra\'s Shortest Path','Medium','Advanced Graphs','SSSP',[C.amz,C.ms,C.goog,C.flip,C.uber],S,null,null,null,['Min-heap priority queue','Relax neighbours on dequeue'],5,9,50.0,30),
  p(442,'Bellman-Ford Shortest Path','Medium','Advanced Graphs','SSSP',[C.amz,C.ms,C.goog,C.tcs,C.infy],SS,null,null,null,['Relax all edges V-1 times','Handles negative weights'],4,7,50.0,30),
  p(443,'Floyd-Warshall All Pairs','Medium','Advanced Graphs','APSP',[C.amz,C.ms,C.goog,C.tcs],SS,null,null,null,['Triple loop DP: O(V^3)','Handles negative edges (not cycles)'],4,7,50.0,30),
  p(444,'Kruskal Minimum Spanning Tree','Medium','Advanced Graphs','MST',[C.amz,C.ms,C.goog,C.flip,C.tcs],S,null,null,null,['Sort edges, use DSU to avoid cycles','Greedily add cheapest safe edge'],5,8,50.0,30),
  p(445,'Prim\'s Minimum Spanning Tree','Medium','Advanced Graphs','MST',[C.amz,C.ms,C.goog],S,null,null,null,['Min-heap: expand from source by cheapest edge','Mark visited vertices'],4,7,50.0,30),
  p(446,'Strongly Connected Components (Kosaraju)','Hard','Advanced Graphs','SCC',[C.amz,C.goog,C.ms,C.flip],S,null,null,null,['DFS on original, then on reversed graph','Order by finish times'],4,7,50.0,40),
  p(447,'Strongly Connected Components (Tarjan)','Hard','Advanced Graphs','SCC',[C.amz,C.goog,C.ms],S,'critical-connections-in-a-network',null,null,['Single DFS with disc/low arrays','Stack-based SCC identification'],4,7,50.0,40),
  p(448,'Euler Circuit and Path','Hard','Advanced Graphs','Euler',[C.amz,C.goog,C.ms],S,'reconstruct-itinerary',null,null,['Hierholzer\'s algorithm','All vertices even degree for Euler circuit'],4,7,40.5,40),
  p(449,'Topological Sort Applications','Medium','Advanced Graphs','DAG',[C.amz,C.ms,C.goog,C.flip,C.tcs],S,'course-schedule-iv',null,null,['Transitive closure using topological order','Floyd-Warshall on DAG'],3,6,44.7,30),
  p(450,'Bipartite Matching','Hard','Advanced Graphs','Matching',[C.amz,C.goog,C.ms,C.flip],SS,null,null,null,['Augmenting path algorithm','DFS to find augmenting paths'],3,5,50.0,45),
  p(451,'Minimum Cut in Graph','Hard','Advanced Graphs','Max Flow',[C.amz,C.goog,C.ms,C.fb],SS,null,null,null,['Max-Flow Min-Cut theorem','Ford-Fulkerson or Edmonds-Karp algorithm'],3,5,50.0,50),
  p(452,'Shortest Path with k Edges','Medium','Advanced Graphs','DP',[C.amz,C.goog,C.ms],S,'cheapest-flights-within-k-stops',null,null,['DP with k as second dimension','Bellman-Ford with relaxation limit'],4,7,40.6,30),
  p(453,'Word Ladder II','Hard','Advanced Graphs','BFS',[C.amz,C.goog,C.ms,C.fb],S,'word-ladder-ii',null,null,['BFS to build layer graph','DFS/backtrack to collect all paths'],3,5,27.8,60),
  p(454,'Travelling Salesman Problem','Hard','Advanced Graphs','Bitmask DP',[C.amz,C.goog,C.ms,C.uber],SS,null,null,null,['Bitmask DP: dp[mask][v] = min cost to visit all in mask ending at v','O(2^n * n^2) time'],3,5,50.0,60),
  p(455,'Maximum Flow (Ford-Fulkerson)','Hard','Advanced Graphs','Max Flow',[C.amz,C.goog,C.ms,C.flip],SS,null,null,null,['Find augmenting paths in residual graph','Add bottleneck to flow until no path found'],3,5,50.0,50),
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    let inserted = 0;
    let updated  = 0;
    let errors   = 0;

    for (const prob of problems) {
      try {
        const result = await DSAProblem.updateOne(
          { number: prob.number },
          { $set: prob },
          { upsert: true }
        );
        if (result.upsertedCount > 0) inserted++;
        else updated++;
      } catch (err) {
        console.error(`❌ Problem #${prob.number} (${prob.title}): ${err.message}`);
        errors++;
      }
    }

    console.log(`\n🎉 Seed complete!`);
    console.log(`   Inserted : ${inserted}`);
    console.log(`   Updated  : ${updated}`);
    console.log(`   Errors   : ${errors}`);
    console.log(`   Total    : ${problems.length} problems across 24 topics\n`);

    // Print topic breakdown
    const topics = [...new Set(problems.map(p => p.topic))];
    console.log('📚 Topic Breakdown:');
    for (const t of topics) {
      const count = problems.filter(p => p.topic === t).length;
      console.log(`   ${t.padEnd(30)} ${count} problems`);
    }

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

seed();
