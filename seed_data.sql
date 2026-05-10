-- Seed Data for LeetClone
-- Note: Admin user is preserved if not cleared, but let's ensure we have categories.

-- 1. Two Sum Problem
INSERT INTO questions (title, description, difficulty, created_at) 
VALUES ('Two Sum', 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.', 'EASY', NOW());

SET @two_sum_id = (SELECT id FROM questions WHERE title = 'Two Sum');

INSERT INTO question_tags (question_id, tag) VALUES 
(@two_sum_id, 'Array'), 
(@two_sum_id, 'Hash Table');

-- Dummy code (Boilerplate)
INSERT INTO question_dummy_code (question_id, language, code) VALUES 
(@two_sum_id, 'python', 'def twoSum(nums, target):\n    # Write your code here\n    pass'),
(@two_sum_id, 'java', 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your code here\n        return new int[]{};\n    }\n}'),
(@two_sum_id, 'cpp', 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your code here\n    }\n};');

-- Driver code (Wrapper)
INSERT INTO question_driver_code (question_id, language, code) VALUES 
(@two_sum_id, 'python', 'import sys\nimport json\n\n# USER_CODE\n\nif __name__ == "__main__":\n    line1 = sys.stdin.readline()\n    line2 = sys.stdin.readline()\n    if not line1 or not line2:\n        sys.exit(0)\n    nums = json.loads(line1)\n    target = int(line2)\n    result = twoSum(nums, target)\n    print(json.dumps(sorted(result)))'),
(@two_sum_id, 'java', 'import java.util.*;\nimport java.util.stream.*;\n\npublic class Main {\n    // USER_CODE\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLine()) return;\n        String line1 = sc.nextLine();\n        String[] parts = line1.substring(1, line1.length() - 1).split(",");\n        int[] nums = Arrays.stream(parts).map(String::trim).mapToInt(Integer::parseInt).toArray();\n        int target = Integer.parseInt(sc.nextLine());\n        \n        Solution sol = new Solution();\n        int[] result = sol.twoSum(nums, target);\n        Arrays.sort(result);\n        System.out.println("[" + result[0] + "," + result[1] + "]");\n    }\n}');

-- Test Cases
INSERT INTO test_cases (question_id, input, expected_output) VALUES 
(@two_sum_id, '[2,7,11,15]\n9', '[0, 1]'),
(@two_sum_id, '[3,2,4]\n6', '[1, 2]'),
(@two_sum_id, '[3,3]\n6', '[0, 1]');


-- 2. String Anagrams (Group Anagrams style or Order Independent result)
INSERT INTO questions (title, description, difficulty, use_driver_validation, created_at) 
VALUES ('All Anagrams in a String', 'Given two strings s and p, return an array of all the start indices of p''s anagrams in s. You may return the answer in any order.', 'MEDIUM', true, NOW());

SET @anagrams_id = (SELECT id FROM questions WHERE title = 'All Anagrams in a String');

INSERT INTO question_tags (question_id, tag) VALUES 
(@anagrams_id, 'Hash Table'), 
(@anagrams_id, 'String'),
(@anagrams_id, 'Sliding Window');

INSERT INTO question_dummy_code (question_id, language, code) VALUES 
(@anagrams_id, 'python', 'def findAnagrams(s, p):\n    # Write your code here\n    pass');

INSERT INTO question_driver_code (question_id, language, code) VALUES 
(@anagrams_id, 'python', 'import sys\nimport json\nfrom collections import Counter\n\n# USER_CODE\n\nif __name__ == "__main__":\n    s = sys.stdin.readline().strip()\n    p = sys.stdin.readline().strip()\n    if not s or not p:\n        result = findAnagrams(s, p)\n        print("VALID" if result == [] else json.dumps(result))\n        sys.exit(0)\n        \n    user_result = findAnagrams(s, p)\n    \n    # Validation Logic\n    def get_expected(s, p):\n        res = []\n        p_count = Counter(p)\n        s_count = Counter(s[:len(p)-1])\n        for i in range(len(p)-1, len(s)):\n            s_count[s[i]] += 1\n            if s_count == p_count:\n                res.append(i - len(p) + 1)\n            s_count[s[i-len(p)+1]] -= 1\n            if s_count[s[i-len(p)+1]] == 0:\n                del s_count[s[i-len(p)+1]]\n        return res\n\n    expected = get_expected(s, p)\n    if user_result is not None and sorted(user_result) == sorted(expected):\n        print("VALID")\n    else:\n        print(json.dumps(user_result))');

-- Test Cases
INSERT INTO test_cases (question_id, input, expected_output) VALUES 
(@anagrams_id, 'cbaebabacd\nabc', '[0, 6]'),
(@anagrams_id, 'abab\nab', '[0, 1, 2]');
