import { useState } from 'react';
import { 
  Code, 
  Play, 
  CheckCircle2, 
  AlertCircle,
  List,
  Cpu,
  Clock
} from 'lucide-react';

interface Problem {
  id: string;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  exampleInput: string;
  exampleOutput: string;
  template: string;
  correctKeywords: string[];
}

const PROBLEMS: Problem[] = [
  {
    id: 'duplicate',
    title: 'Find Duplicate Number',
    category: 'Arrays',
    difficulty: 'Medium',
    description: 'Given an array of integers nums containing n + 1 integers where each integer is in the range [1, n] inclusive. There is only one repeated number in nums, return this repeated number. You must solve the problem without modifying the array nums and uses only constant extra space.',
    exampleInput: 'nums = [1,3,4,2,2]',
    exampleOutput: '2',
    template: `public class Solution {
    public int findDuplicate(int[] nums) {
        // Implement Floyd's Tortoise and Hare (Cycle Detection)
        int tortoise = nums[0];
        int hare = nums[0];
        
        // Phase 1: Finding intersection
        do {
            tortoise = nums[tortoise];
            hare = nums[nums[hare]];
        } while (tortoise != hare);
        
        // Phase 2: Finding entrance to cycle
        tortoise = nums[0];
        while (tortoise != hare) {
            tortoise = nums[tortoise];
            hare = nums[hare];
        }
        
        return hare;
    }
}`,
    correctKeywords: ['tortoise', 'hare', 'while', 'nums[']
  },
  {
    id: 'reverse_list',
    title: 'Reverse a Linked List',
    category: 'Linked Lists',
    difficulty: 'Easy',
    description: 'Given the head of a singly linked list, reverse the list, and return its reversed list node head. A linked list node is represented by: class ListNode { int val; ListNode next; }',
    exampleInput: 'head = [1,2,3,4,5]',
    exampleOutput: '[5,4,3,2,1]',
    template: `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode(int x) { val = x; }
 * }
 */
public class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode current = head;
        
        while (current != null) {
            ListNode nextTemp = current.next;
            current.next = prev;
            prev = current;
            current = nextTemp;
        }
        
        return prev;
    }
}`,
    correctKeywords: ['prev', 'current', 'nextTemp', 'while']
  },
  {
    id: 'lru_cache',
    title: 'Implement LRU Cache',
    category: 'Design',
    difficulty: 'Hard',
    description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement the LRUCache class: get(key) returns value if present, else -1; put(key, value) updates/inserts key. Both must run in O(1) average time complexity.',
    exampleInput: '["LRUCache", "put", "put", "get", "put", "get"]\\n[[2], [1, 1], [2, 2], [1], [3, 3], [2]]',
    exampleOutput: '[null, null, null, 1, null, -1]',
    template: `import java.util.HashMap;
 
public class LRUCache {
    class Node {
        int key;
        int value;
        Node prev;
        Node next;
    }
    
    private HashMap<Integer, Node> map = new HashMap<>();
    private int capacity;
    private Node head, tail;

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head = new Node();
        tail = new Node();
        head.next = tail;
        tail.prev = head;
    }
    
    public int get(int key) {
        Node node = map.get(key);
        if (node == null) return -1;
        moveToHead(node);
        return node.value;
    }
    
    public void put(int key, int value) {
        Node node = map.get(key);
        if (node == null) {
            Node newNode = new Node();
            newNode.key = key;
            newNode.value = value;
            map.put(key, newNode);
            addNode(newNode);
            if (map.size() > capacity) {
                Node tailNode = popTail();
                map.remove(tailNode.key);
            }
        } else {
            node.value = value;
            moveToHead(node);
        }
    }
    
    private void addNode(Node node) {
        node.prev = head;
        node.next = head.next;
        head.next.prev = node;
        head.next = node;
    }
    
    private void removeNode(Node node) {
        Node prev = node.prev;
        Node next = node.next;
        prev.next = next;
        next.prev = prev;
    }
    
    private void moveToHead(Node node) {
        removeNode(node);
        addNode(node);
    }
    
    private Node popTail() {
        Node res = tail.prev;
        removeNode(res);
        return res;
    }
}`,
    correctKeywords: ['Node', 'HashMap', 'prev', 'next', 'capacity']
  }
];

export default function CodingSimulator() {
  const [selectedProbIdx, setSelectedProbIdx] = useState(0);
  const [code, setCode] = useState(PROBLEMS[0].template);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    status: 'Accepted' | 'Wrong Answer' | 'Compile Error';
    message: string;
    runtime?: string;
    memory?: string;
    testCasesPassed?: string;
  } | null>(null);

  const handleSelectProblem = (idx: number) => {
    setSelectedProbIdx(idx);
    setCode(PROBLEMS[idx].template);
    setResult(null);
  };

  const runCodeSubmit = () => {
    setSubmitting(true);
    setResult(null);

    // Simulate compiler latency
    setTimeout(() => {
      setSubmitting(false);
      const problem = PROBLEMS[selectedProbIdx];
      const codeLower = code.toLowerCase();
      
      const missingKeywords = problem.correctKeywords.filter(keyword => !codeLower.includes(keyword.toLowerCase()));

      if (codeLower.length < 50 || !codeLower.includes('class') || !codeLower.includes('public')) {
        setResult({
          status: 'Compile Error',
          message: 'Solution.java: line 3: class declaration error or syntax brackets missing.'
        });
      } else if (missingKeywords.length > 0) {
        setResult({
          status: 'Wrong Answer',
          message: `Test failed for input: ${problem.exampleInput}. Expected: ${problem.exampleOutput}. Returned: -1. Detail: Incomplete logic or incorrect complexity structure (missing ${missingKeywords.join(', ')})`
        });
      } else {
        setResult({
          status: 'Accepted',
          message: 'Your code compiled and executed successfully against all hidden test cases.',
          runtime: '2ms (Beats 94.2% of Java submissions)',
          memory: '42.8 MB (Beats 82.5% of Java submissions)',
          testCasesPassed: '18 / 18'
        });
      }
    }, 1500);
  };

  const activeProblem = PROBLEMS[selectedProbIdx];

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
          Coding <span style={{ color: 'var(--primary)' }}>Sandbox Simulator</span>
        </h1>
        <p className="text-secondary">
          Solve classic Data Structures and Algorithms questions directly in Java and submit them to a mock test harness.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        
        {/* Left: Problem Selector list */}
        <div className="span-4" style={{ gridColumn: 'span 3 / span 3' }}>
          <div className="card" style={{ padding: '16px' }}>
            <div className="text-xs text-secondary font-bold uppercase letter-spacing-1 mb-4" style={{ padding: '0 4px' }}>
              Select Challenge
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {PROBLEMS.map((prob, i) => (
                <button
                  key={prob.id}
                  type="button"
                  onClick={() => handleSelectProblem(i)}
                  className="btn"
                  style={{
                    display: 'block',
                    textAlign: 'left',
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid transparent',
                    backgroundColor: selectedProbIdx === i ? 'var(--primary-glow)' : 'transparent',
                    borderColor: selectedProbIdx === i ? 'rgba(168, 85, 247, 0.2)' : 'transparent',
                    color: selectedProbIdx === i ? '#ffffff' : 'var(--text-primary)'
                  }}
                >
                  <div className="text-sm font-semibold" style={{ color: selectedProbIdx === i ? 'var(--primary)' : 'inherit' }}>{prob.title}</div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px', alignItems: 'center' }}>
                    <span className="badge badge-secondary" style={{ fontSize: '9px', padding: '2px 6px' }}>
                      {prob.category}
                    </span>
                    <span 
                      style={{ 
                        fontSize: '10px', 
                        fontWeight: 600,
                        color: prob.difficulty === 'Easy' ? 'var(--success)' : prob.difficulty === 'Medium' ? 'var(--warning)' : 'var(--error)' 
                      }}
                    >
                      {prob.difficulty}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center/Right: Problem details & Code area */}
        <div className="span-8" style={{ gridColumn: 'span 9 / span 9', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Description Card */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h2 style={{ fontSize: '1.3rem' }}>{activeProblem.title}</h2>
              <span 
                className="badge" 
                style={{ 
                  background: activeProblem.difficulty === 'Easy' ? 'var(--success-bg)' : activeProblem.difficulty === 'Medium' ? 'var(--warning-bg)' : 'var(--error-bg)',
                  color: activeProblem.difficulty === 'Easy' ? 'var(--success)' : activeProblem.difficulty === 'Medium' ? 'var(--warning)' : 'var(--error)'
                }}
              >
                {activeProblem.difficulty}
              </span>
            </div>
            
            <p className="text-sm text-secondary mb-6" style={{ lineHeight: 1.6 }}>
              {activeProblem.description}
            </p>

            <div className="grid grid-2">
              <div>
                <div className="text-xs text-secondary font-bold uppercase mb-1">EXAMPLE INPUT</div>
                <pre style={{ margin: 0, padding: '10px', background: '#07080c', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace', border: '1px solid var(--border-color)', color: 'var(--secondary)' }}>
                  {activeProblem.exampleInput}
                </pre>
              </div>
              <div>
                <div className="text-xs text-secondary font-bold uppercase mb-1">EXPECTED OUTPUT</div>
                <pre style={{ margin: 0, padding: '10px', background: '#07080c', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace', border: '1px solid var(--border-color)', color: 'var(--success)' }}>
                  {activeProblem.exampleOutput}
                </pre>
              </div>
            </div>
          </div>

          {/* Code Editor */}
          <div className="card" style={{ overflow: 'hidden' }}>
            
            {/* Header controls */}
            <div 
              style={{ 
                padding: '12px 24px', 
                backgroundColor: 'rgba(255,255,255,0.01)', 
                borderBottom: '1px solid var(--border-color)', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center' 
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 700, fontFamily: 'monospace' }}>
                <Code size={18} className="text-primary" />
                <span>Solution.java</span>
              </div>
              
              <button
                type="button"
                className="btn btn-accent btn-small"
                onClick={runCodeSubmit}
                disabled={submitting}
                style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                {submitting ? (
                  <>
                    <div className="spinner" style={{ width: '12px', height: '12px', borderWidth: '1.5px', borderTopColor: '#000000' }}></div>
                    <span>Running...</span>
                  </>
                ) : (
                  <>
                    <Play size={14} fill="currentColor" />
                    <span>Run Tests</span>
                  </>
                )}
              </button>
            </div>

            {/* Editor Content Area */}
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={submitting}
              style={{
                width: '100%',
                height: '350px',
                backgroundColor: '#07080c',
                color: '#a78bfa',
                border: 'none',
                padding: '20px',
                fontFamily: 'Consolas, Monaco, monospace',
                fontSize: '13px',
                lineHeight: '1.6',
                outline: 'none',
                resize: 'vertical',
                display: 'block'
              }}
            />
          </div>

          {/* Compile/Verification result */}
          {result && (
            <div 
              className="card animate-fade-in" 
              style={{ 
                padding: '24px', 
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: result.status === 'Accepted' ? 'rgba(34,197,94,0.3)' : result.status === 'Wrong Answer' ? 'rgba(244,63,94,0.3)' : 'rgba(234,179,8,0.3)',
                background: result.status === 'Accepted' ? 'rgba(34,197,94,0.02)' : result.status === 'Wrong Answer' ? 'rgba(244,63,94,0.02)' : 'rgba(234,179,8,0.02)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                {result.status === 'Accepted' ? (
                  <CheckCircle2 size={20} style={{ color: 'var(--success)' }} />
                ) : (
                  <AlertCircle size={20} style={{ color: result.status === 'Wrong Answer' ? 'var(--error)' : 'var(--warning)' }} />
                )}
                <span 
                  style={{ 
                    fontWeight: 800, 
                    fontSize: '1.1rem',
                    color: result.status === 'Accepted' ? 'var(--success)' : result.status === 'Wrong Answer' ? 'var(--error)' : 'var(--warning)'
                  }}
                >
                  {result.status}
                </span>
              </div>

              <p className="text-sm text-secondary mb-4" style={{ fontFamily: result.status !== 'Accepted' ? 'monospace' : 'inherit' }}>
                {result.message}
              </p>

              {result.status === 'Accepted' && (
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                    <List size={14} />
                    <span className="text-xs">Passed: <strong>{result.testCasesPassed}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                    <Clock size={14} />
                    <span className="text-xs">Time: <strong>{result.runtime}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                    <Cpu size={14} />
                    <span className="text-xs">Memory: <strong>{result.memory}</strong></span>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
