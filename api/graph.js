const USER_ID = "Dev_07042005"; 
const EMAIL_ID = "dev.vachhani.btech2023@sitpune.edu.in"; 
const ENROLLMENT_NUMBER = "24070122517"; 

function processGraph(edges) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const validEdgeSet = new Set();
  const validEdges = [];

  for (let raw of edges) {
    const entry = typeof raw === "string" ? raw.trim() : String(raw).trim();

    const match = entry.match(/^([A-Z])->([A-Z])$/);
    if (!match) {
      invalidEntries.push(raw);
      continue;
    }

    const [, parent, child] = match;

    if (parent === child) {
      invalidEntries.push(raw);
      continue;
    }

    const edgeKey = `${parent}->${child}`;
    if (validEdgeSet.has(edgeKey)) {
      if (!duplicateEdges.includes(edgeKey)) {
        duplicateEdges.push(edgeKey);
      }
    } else {
      validEdgeSet.add(edgeKey);
      validEdges.push({ parent, child });
    }
  }

  const children = {}; 
  const parentOf = {}; 

  for (const { parent, child } of validEdges) {
    if (!children[parent]) children[parent] = [];
    if (!children[child]) children[child] = [];

    if (parentOf[child] !== undefined) {
      continue;
    }

    parentOf[child] = parent;
    children[parent].push(child);
  }

  const allNodes = new Set([
    ...Object.keys(children),
    ...Object.keys(parentOf),
  ]);

  if (allNodes.size === 0) {
    return {
      user_id: USER_ID,
      email_id: EMAIL_ID,
      enrollment_number: ENROLLMENT_NUMBER,
      hierarchies: [],
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary: {
        total_trees: 0,
        total_cycles: 0,
        largest_tree_root: "",
      },
    };
  }

  const parent = {};
  function find(x) {
    if (parent[x] === undefined) parent[x] = x;
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  function union(a, b) {
    parent[find(a)] = find(b);
  }

  for (const { parent: p, child: c } of validEdges) {
    union(p, c);
  }

  const components = {};
  for (const node of allNodes) {
    const root = find(node);
    if (!components[root]) components[root] = new Set();
    components[root].add(node);
  }

  const hierarchies = [];

  for (const componentNodes of Object.values(components)) {
    const nodeList = [...componentNodes].sort();

    const roots = nodeList.filter((n) => parentOf[n] === undefined);

    function hasCycle(startNodes) {
      const visited = new Set();
      const stack = new Set();

      function dfs(node) {
        if (stack.has(node)) return true;
        if (visited.has(node)) return false;
        visited.add(node);
        stack.add(node);
        for (const child of (children[node] || [])) {
          if (dfs(child)) return true;
        }
        stack.delete(node);
        return false;
      }

      for (const n of startNodes) {
        if (!visited.has(n)) {
          if (dfs(n)) return true;
        }
      }
      return false;
    }

    const cycleDetected = hasCycle(roots.length > 0 ? roots : nodeList);

    let rootNode;
    if (roots.length > 0) {
      rootNode = roots.sort()[0];
    } else {
      rootNode = nodeList[0];
    }

    if (cycleDetected) {
      hierarchies.push({
        root: rootNode,
        tree: {},
        has_cycle: true,
      });
    } else {
      function buildTree(node) {
        const result = {};
        const nodeChildren = children[node] || [];
        for (const child of nodeChildren) {
          result[child] = buildTree(child);
        }
        return result;
      }

      function calcDepth(node) {
        const nodeChildren = children[node] || [];
        if (nodeChildren.length === 0) return 1;
        return 1 + Math.max(...nodeChildren.map(calcDepth));
      }

      const tree = {};
      tree[rootNode] = buildTree(rootNode);
      const depth = calcDepth(rootNode);

      hierarchies.push({
        root: rootNode,
        tree,
        depth,
      });
    }
  }

  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  const nonCyclic = hierarchies.filter((h) => !h.has_cycle);
  const cyclic = hierarchies.filter((h) => h.has_cycle);

  let largestRoot = "";
  if (nonCyclic.length > 0) {
    nonCyclic.sort((a, b) => {
      if (b.depth !== a.depth) return b.depth - a.depth;
      return a.root.localeCompare(b.root);
    });
    largestRoot = nonCyclic[0].root;
  }

  return {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    enrollment_number: ENROLLMENT_NUMBER,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: nonCyclic.length,
      total_cycles: cyclic.length,
      largest_tree_root: largestRoot,
    },
  };
}

module.exports = { processGraph };