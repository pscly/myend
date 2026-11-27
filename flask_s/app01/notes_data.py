"""Curated technical study notes for pscly.cn."""

from __future__ import annotations

NOTES_CATEGORIES = [
    {"id": "all", "label": "全部笔记"},
    {"id": "algorithm", "label": "算法基础"},
    {"id": "data-structure", "label": "数据结构与图论"},
    {"id": "engineering", "label": "工程与后端实践"},
]


NOTES: list[dict] = [
    {
        "slug": "big-o",
        "legacy_paths": ["bj1.html"],
        "number": "01",
        "title": "算法 · 大O表示法与渐进复杂度",
        "short_title": "算法 · 大O表示法",
        "category": "algorithm",
        "category_label": "算法基础",
        "chip_variant": "blue",
        "tag": "O(log n) · O(n)",
        "read_time": "6 分钟",
        "updated_at": "2026-11-27",
        "summary": "从二分查找与简单查找的增速差异出发，掌握常见大O复杂度阶梯、估算技巧与经典练习解析。",
        "toc": [
            {"id": "intro", "title": "为什么需要大O表示法"},
            {"id": "complexity-ladder", "title": "常见时间复杂度阶梯"},
            {"id": "binary-search", "title": "二分查找 vs 简单查找"},
            {"id": "rules", "title": "大O估算的 4 条核心原则"},
            {"id": "exercises", "title": "经典练习与解析"},
        ],
        "body_html": '''
<h2 id="intro">为什么需要大O表示法</h2>
<p>随着列表规模的不断增长，二分查找的速度比简单查找快得多。很多初学者会误以为「二分查找大概比简单查找快 15 倍」，但实际上，当列表包含 <strong>10 亿个元素</strong> 时，简单查找最多需要 10 亿次比较，而二分查找只需要 <strong>30 次</strong>，速度差距高达 <strong>3300 万倍</strong>。</p>
<div class="note-callout note-callout--info">
  <strong>核心直觉：</strong>算法的速度指的并非绝对耗时（秒），而是<strong>操作数随输入规模 n 增长的增速</strong>。大O表示法描述的正是「最坏情况下操作数的增长量级」。
</div>

<h2 id="complexity-ladder">常见时间复杂度阶梯</h2>
<p>下面按运行速度从快到慢，梳理工程与算法题中最常见的 6 种复杂度量级：</p>

<div class="note-diagram" role="img" aria-label="常见时间复杂度增长对比图">
  <svg viewBox="0 0 640 220" style="display:block;width:100%;height:auto;" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bigoGrid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="currentColor" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="currentColor" stop-opacity="0.02"/>
      </linearGradient>
    </defs>
    <rect x="44" y="16" width="568" height="168" rx="12" fill="url(#bigoGrid)" stroke="currentColor" stroke-opacity="0.14"/>
    <g stroke="currentColor" stroke-opacity="0.1" stroke-dasharray="4 4">
      <line x1="44" y1="58" x2="612" y2="58"/>
      <line x1="44" y1="100" x2="612" y2="100"/>
      <line x1="44" y1="142" x2="612" y2="142"/>
    </g>
    <!-- O(1) -->
    <path d="M 52 172 L 600 172" fill="none" stroke="#10b981" stroke-width="2.6" stroke-linecap="round"/>
    <!-- O(log n) -->
    <path d="M 52 172 Q 160 154 600 146" fill="none" stroke="#3b82f6" stroke-width="2.6" stroke-linecap="round"/>
    <!-- O(n) -->
    <path d="M 52 172 L 600 104" fill="none" stroke="#6366f1" stroke-width="2.6" stroke-linecap="round"/>
    <!-- O(n log n) -->
    <path d="M 52 172 Q 340 132 585 52" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>
    <!-- O(n^2) -->
    <path d="M 52 172 Q 210 158 310 24" fill="none" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>
    <!-- O(n!) -->
    <path d="M 52 172 Q 115 162 146 24" fill="none" stroke="#a855f7" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round"/>
    <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11.5" font-weight="600">
      <text x="152" y="34" fill="#a855f7">O(n!)</text>
      <text x="318" y="34" fill="#ef4444">O(n²)</text>
      <text x="514" y="46" fill="#f59e0b">O(n log n)</text>
      <text x="556" y="98" fill="#6366f1">O(n)</text>
      <text x="536" y="140" fill="#3b82f6">O(log n)</text>
      <text x="562" y="167" fill="#10b981">O(1)</text>
    </g>
    <text x="328" y="206" text-anchor="middle" fill="currentColor" opacity="0.65" font-size="12">输入规模 n 增大 →</text>
    <text x="20" y="104" text-anchor="middle" fill="currentColor" opacity="0.65" font-size="12" transform="rotate(-90 20 104)">操作数增长 →</text>
  </svg>
</div>

<div class="table-responsive">
  <table class="table">
    <thead>
      <tr>
        <th>复杂度</th>
        <th>名称</th>
        <th>代表算法</th>
        <th>n = 1,000,000 约需操作数</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><code>O(1)</code></td><td>常数时间</td><td>数组下标访问、哈希表查找</td><td>1 次</td></tr>
      <tr><td><code>O(log n)</code></td><td>对数时间</td><td>二分查找、平衡树查询</td><td>~20 次</td></tr>
      <tr><td><code>O(n)</code></td><td>线性时间</td><td>简单查找、单次遍历</td><td>100 万次</td></tr>
      <tr><td><code>O(n log n)</code></td><td>线性对数</td><td>快速排序、归并排序</td><td>~2,000 万次</td></tr>
      <tr><td><code>O(n²)</code></td><td>平方时间</td><td>选择排序、冒泡排序</td><td>1 万亿次</td></tr>
      <tr><td><code>O(n!)</code></td><td>阶乘时间</td><td>暴力求解旅行商问题（TSP）</td><td>天文数字</td></tr>
    </tbody>
  </table>
</div>

<h2 id="binary-search">二分查找 vs 简单查找</h2>
<p>二分查找要求<strong>输入数组必须有序</strong>。每次比较都直接排除一半的候选区间，因此最多执行 <code>⌈log₂ n⌉</code> 次：</p>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>def binary_search(nums: list[int], target: int) -> int:
    """在有序数组中查找 target，找到返回下标，否则返回 -1。"""
    low, high = 0, len(nums) - 1

    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(binary_search([1, 3, 5, 7, 9, 11], 7))  # 输出: 3</code></pre>
</div>

<h2 id="rules">大O估算的 4 条核心原则</h2>
<ul>
  <li><strong>关注增速而非硬件耗时：</strong>不同机器每步耗时不同，但增长趋势不变。</li>
  <li><strong>忽略低阶项与常数系数：</strong><code>O(2n + 10)</code>、<code>O(n / 26)</code> 统统记作 <code>O(n)</code>。</li>
  <li><strong>默认讨论最坏情况：</strong>除非特别说明（如快速排序常讨论平均情况 <code>O(n log n)</code>）。</li>
  <li><strong>小规模数据常数项仍有意义：</strong>当两种算法同属 <code>O(n log n)</code> 时，常数更小的快排通常在实践中优于归并排序。</li>
</ul>

<h2 id="exercises">经典练习与解析</h2>
<p>针对「电话簿查找」场景，使用大O表示法给出下面 4 个操作的运行时间：</p>
<ol>
  <li>在电话簿中根据<strong>名字</strong>查找电话号码（电话簿按姓名排序）。</li>
  <li>在电话簿中根据<strong>电话号码</strong>找人（提示：号码无序，必须扫描整个电话簿）。</li>
  <li>阅读电话簿中<strong>每个人</strong>的电话号码。</li>
  <li>阅读电话簿中<strong>姓名以 A 打头</strong>的人的电话号码。</li>
</ol>

<blockquote>2021年04月30日 原始随笔记录：当时自己蒙的答案是 1. O(n) / 2. O(n) / 3. O(n) / 4. ???</blockquote>

<details class="note-details">
  <summary>展开查看参考解析</summary>
  <ol>
    <li><strong><code>O(log n)</code></strong>：电话簿按姓名有序排列，可以直接使用二分查找。</li>
    <li><strong><code>O(n)</code></strong>：电话号码无序，最坏情况要逐条翻完整个电话簿。</li>
    <li><strong><code>O(n)</code></strong>：每个人都要读一遍，操作数与人数成正比。</li>
    <li><strong><code>O(n)</code></strong>：虽然只读 1/26 的条目，但大O表示法会<strong>忽略常数因子</strong> <code>1/26</code>，本质仍是线性增长 <code>O(n)</code>。</li>
  </ol>
</details>
''',
    },
    {
        "slug": "selection-sort",
        "legacy_paths": [],
        "number": "02",
        "title": "数据结构 · 数组、链表与选择排序",
        "short_title": "数组、链表与选择排序",
        "category": "algorithm",
        "category_label": "算法基础",
        "chip_variant": "blue",
        "tag": "O(1) · O(n²)",
        "read_time": "5 分钟",
        "updated_at": "2026-11-27",
        "summary": "理解内存连续存储与指针链式存储的本质差异，对比读取/插入/删除复杂度，并手写选择排序。",
        "toc": [
            {"id": "memory", "title": "内存模型：数组 vs 链表"},
            {"id": "compare", "title": "核心操作复杂度对比"},
            {"id": "selection-sort", "title": "选择排序思想与实现"},
            {"id": "when-to-use", "title": "工程中的选择建议"},
        ],
        "body_html": '''
<h2 id="memory">内存模型：数组 vs 链表</h2>
<p>可以把计算机内存想象成一排带编号的抽屉。<strong>数组</strong>要求所有元素在内存中<strong>紧密相邻</strong>，因此只要知道首地址和下标，就能一步算出任意元素的内存位置；而<strong>链表</strong>的元素可以分散在内存的任意位置，每个节点额外保存下一个节点的内存地址。</p>
<ul>
  <li><strong>数组优势：</strong>支持 <code>O(1)</code> 随机访问，且 CPU 缓存局部性（Cache Locality）极佳。</li>
  <li><strong>链表优势：</strong>在已知前驱节点的前提下，插入或删除只需修改指针指向，无需搬移后续元素。</li>
</ul>

<h2 id="compare">核心操作复杂度对比</h2>
<div class="table-responsive">
  <table class="table">
    <thead>
      <tr>
        <th>操作类型</th>
        <th>数组（Array）</th>
        <th>链表（Linked List）</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>按索引随机读取</td><td><code>O(1)</code></td><td><code>O(n)</code></td></tr>
      <tr><td>头部插入 / 删除</td><td><code>O(n)</code></td><td><code>O(1)</code></td></tr>
      <tr><td>尾部追加</td><td><code>O(1)</code> 均摊</td><td><code>O(1)</code>（维护尾指针）</td></tr>
      <tr><td>中间删除（已定位）</td><td><code>O(n)</code></td><td><code>O(1)</code></td></tr>
    </tbody>
  </table>
</div>

<h2 id="selection-sort">选择排序思想与实现</h2>
<p>选择排序的思路非常直观：每一轮从未排序区间中扫描出最小的元素，放到已排序区间的末尾。第 1 轮需要扫描 <code>n</code> 次，第 2 轮 <code>n-1</code> 次……总操作数为 <code>n(n+1)/2</code>，忽略常数与低阶项后复杂度为 <strong><code>O(n²)</code></strong>。</p>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>def selection_sort(arr: list[int]) -> list[int]:
    """原地选择排序，时间复杂度 O(n²)，额外空间复杂度 O(1)。"""
    nums = arr[:]
    n = len(nums)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if nums[j] < nums[min_idx]:
                min_idx = j
        nums[i], nums[min_idx] = nums[min_idx], nums[i]
    return nums

print(selection_sort([64, 25, 12, 22, 11]))  # [11, 12, 22, 25, 64]</code></pre>
</div>

<h2 id="when-to-use">工程中的选择建议</h2>
<div class="note-callout note-callout--tip">
  <strong>实践经验：</strong>现代语言中（如 Python <code>list</code>、Go <code>slice</code>、Rust <code>Vec</code>），绝大多数场景优先使用<strong>动态数组</strong>而非链表；只有实现 LRU 缓存（双向链表 + 哈希表）或频繁头尾增删队列（<code>collections.deque</code>）时才考虑链式结构。
</div>
''',
    },
    {
        "slug": "recursion",
        "legacy_paths": [],
        "number": "03",
        "title": "算法 · 递归与调用栈工作原理",
        "short_title": "递归与调用栈",
        "category": "algorithm",
        "category_label": "算法基础",
        "chip_variant": "blue",
        "tag": "Call Stack",
        "read_time": "5 分钟",
        "updated_at": "2026-11-27",
        "summary": "拆解基线条件与递归条件，看清函数调用栈的压栈与弹栈过程，避免栈溢出与重复计算陷阱。",
        "toc": [
            {"id": "two-parts", "title": "递归函数的两个必备条件"},
            {"id": "call-stack", "title": "调用栈（Call Stack）执行轨迹"},
            {"id": "memo", "title": "避坑：栈溢出与记忆化优化"},
            {"id": "loop-vs-rec", "title": "循环还是递归？"},
        ],
        "body_html": '''
<h2 id="two-parts">递归函数的两个必备条件</h2>
<p>编写递归函数时，最容易犯的错误是忘记终止出口导致无限递归。每一个正确的递归函数都必须清晰地包含两部分：</p>
<ul>
  <li><strong>基线条件（Base Case）：</strong>问题已经小到可以直接给出答案，不再调用自己。</li>
  <li><strong>递归条件（Recursive Case）：</strong>把当前问题缩小一步，并调用自身去解决更小的子问题。</li>
</ul>

<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>def factorial(n: int) -> int:
    if n <= 1:          # 基线条件：直接返回，终止递归
        return 1
    return n * factorial(n - 1)  # 递归条件：规模缩小 1

print(factorial(5))  # 120</code></pre>
</div>

<h2 id="call-stack">调用栈（Call Stack）执行轨迹</h2>
<p>每当你调用一个函数，运行时就会在内存的<strong>调用栈</strong>顶部压入一个栈帧（Stack Frame），保存该次调用的参数和局部变量；等函数 <code>return</code> 后，该栈帧弹出并把结果交还给上一层。</p>
<div class="code-block">
  <div class="code-block-header"><span>trace</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>压栈阶段：factorial(4) -> factorial(3) -> factorial(2) -> factorial(1)
弹栈回溯：factorial(1)=1 -> 2*1=2 -> 3*2=6 -> 4*6=24</code></pre>
</div>

<h2 id="memo">避坑：栈溢出与记忆化优化</h2>
<p>Python 默认最大递归深度为 <code>1000</code>（可通过 <code>sys.getrecursionlimit()</code> 查看）。如果递归深度过深，会抛出 <code>RecursionError</code>；如果存在重叠子问题（例如朴素斐波那契），时间复杂度还会退化到指数级 <code>O(2ⁿ)</code>。</p>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n: int) -> int:
    """加上记忆化缓存后，时间复杂度从 O(2ⁿ) 降为 O(n)。"""
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)</code></pre>
</div>

<h2 id="loop-vs-rec">循环还是递归？</h2>
<div class="note-callout note-callout--info">
  <strong>名言回顾：</strong>「如果使用循环，程序的性能可能更高；如果使用递归，程序可能更容易理解。」在树遍历、目录搜索、分治排序等天然具有层级结构的问题中，递归代码往往极其简洁优雅。
</div>
''',
    },
    {
        "slug": "quicksort",
        "legacy_paths": ["4.快速排序.html"],
        "number": "04",
        "title": "算法 · 分而治之与快速排序",
        "short_title": "算法 · 快速排序",
        "category": "algorithm",
        "category_label": "算法基础",
        "chip_variant": "amber",
        "tag": "O(n log n)",
        "read_time": "7 分钟",
        "updated_at": "2026-11-27",
        "summary": "从分而治之（D&C）策略切入，拆解快速排序的三路划分实现、平均/最坏复杂度分析与基准值优化。",
        "toc": [
            {"id": "dnc", "title": "分而治之（Divide & Conquer）"},
            {"id": "how-it-works", "title": "快速排序核心步骤"},
            {"id": "python-impl", "title": "Python 三路划分实现（含修正）"},
            {"id": "complexity", "title": "为什么平均是 O(n log n)？"},
            {"id": "optimization", "title": "工程优化：随机基准与三数取中"},
        ],
        "body_html": '''
<h2 id="dnc">分而治之（Divide &amp; Conquer）</h2>
<p>面对一个从未见过的新问题时，优秀的算法思维往往不是硬背模板，而是先问自己：<strong>「这个问题能不能用分而治之（D&amp;C）来拆解？」</strong></p>
<p>使用 D&amp;C 解决问题只有两个步骤：</p>
<ol>
  <li>找出最简单的<strong>基线条件</strong>（例如空数组或只有一个元素的数组天然有序）。</li>
  <li>不断将原问题<strong>分解（缩小规模）</strong>，直到最终触达基线条件。</li>
</ol>

<h2 id="how-it-works">快速排序核心步骤</h2>
<p>快速排序正是分而治之最经典的典范，速度远超 <code>O(n²)</code> 的选择排序：</p>
<ul>
  <li><strong>选基准（Pivot）：</strong>从数组中挑选一个元素作为基准值。</li>
  <li><strong>分区（Partition）：</strong>将数组拆分为「小于基准」、「等于基准」、「大于基准」三部分。</li>
  <li><strong>递归合并：</strong>对小于和大于两部分递归执行快排，再按顺序拼接。</li>
</ul>

<h2 id="python-impl">Python 三路划分实现（含修正）</h2>
<p>采用三路划分（<code>less / equal / greater</code>）不仅代码简洁可读，还能在数组中存在大量重复元素时避免退化。下面同时修正了早期笔记中 <code>less</code> 误写 <code>&lt;=</code> 以及遗漏 <code>pivot</code> 本身的小问题：</p>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>import random

def quick_sort(arr: list[int]) -> list[int]:
    """三路划分快速排序（稳定处理重复元素，随机选择基准避免最坏退化）。"""
    if len(arr) < 2:
        return arr

    pivot = random.choice(arr)
    less = [x for x in arr if x < pivot]
    equal = [x for x in arr if x == pivot]
    greater = [x for x in arr if x > pivot]

    return quick_sort(less) + equal + quick_sort(greater)

test_array = [3, 7, 8, 5, 2, 1, 9, 5, 4]
print("排序结果:", quick_sort(test_array))
# 输出: [1, 2, 3, 4, 5, 5, 7, 8, 9]</code></pre>
</div>

<h2 id="complexity">为什么平均是 O(n log n)？</h2>
<p>快速排序的性能高度依赖基准值的选择：</p>
<div class="table-responsive">
  <table class="table">
    <thead>
      <tr>
        <th>情况</th>
        <th>调用栈高度</th>
        <th>每层比较总数</th>
        <th>总时间复杂度</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>最佳 / 平均（近似均分）</td><td><code>O(log n)</code></td><td><code>O(n)</code></td><td><code>O(n log n)</code></td></tr>
      <tr><td>最坏（已排序且固定选首尾）</td><td><code>O(n)</code></td><td><code>O(n)</code></td><td><code>O(n²)</code></td></tr>
    </tbody>
  </table>
</div>

<h2 id="optimization">工程优化：随机基准与三数取中</h2>
<div class="note-callout note-callout--tip">
  <strong>关键技巧：</strong>永远不要在面对潜在有序输入时固定选择 <code>arr[0]</code> 或 <code>arr[-1]</code> 作为基准。使用<strong>随机基准</strong>或<strong>三数取中（首、中、尾的中位数）</strong>，几乎可以彻底规避 <code>O(n²)</code> 退化。
</div>
''',
    },
    {
        "slug": "hash-tables",
        "legacy_paths": [],
        "number": "05",
        "title": "数据结构 · 散列表与哈希冲突处理",
        "short_title": "散列表与哈希冲突",
        "category": "data-structure",
        "category_label": "数据结构与图论",
        "chip_variant": "emerald",
        "tag": "O(1) 均摊",
        "read_time": "6 分钟",
        "updated_at": "2026-11-27",
        "summary": "理解散列函数、填装因子与拉链法/开放寻址，掌握哈希表在缓存、去重和路由映射中的高频应用。",
        "toc": [
            {"id": "concept", "title": "散列表为什么这么快"},
            {"id": "collision", "title": "哈希冲突与填装因子"},
            {"id": "use-cases", "title": "三大经典工程场景"},
            {"id": "python-dict", "title": "Python dict 实用技巧"},
        ],
        "body_html": '''
<h2 id="concept">散列表为什么这么快</h2>
<p>散列表（Hash Table，在 Python 中即 <code>dict</code>）的核心思想是：通过一个<strong>散列函数（Hash Function）</strong>，把任意键（Key）直接映射到数组下标，从而把查找、插入和删除的平均复杂度都压缩到 <strong><code>O(1)</code></strong>。</p>
<p>一个优秀的散列函数需要满足两个性质：</p>
<ul>
  <li><strong>一致性：</strong>相同的输入必须永远输出相同的索引。</li>
  <li><strong>均匀分布：</strong>不同的输入尽量均匀分散到不同的桶（Bucket）中，减少碰撞。</li>
</ul>

<h2 id="collision">哈希冲突与填装因子</h2>
<p>当两个不同的键映射到同一个数组槽位时，就发生了<strong>哈希冲突（Collision）</strong>。主流解决策略有两种：</p>
<ul>
  <li><strong>拉链法（Chaining）：</strong>每个槽位维护一条链表（或红黑树），冲突元素挂在同一条链上。</li>
  <li><strong>开放寻址法（Open Addressing）：</strong>冲突时按探测序列寻找下一个空槽（Python <code>dict</code> 即采用紧凑型开放寻址）。</li>
</ul>
<div class="note-callout note-callout--info">
  <strong>填装因子（Load Factor）= 已存元素数 / 总槽位数。</strong>经验法则：一旦填装因子超过 <code>0.7</code>，就应触发扩容（Resize）并重新哈希，以维持 <code>O(1)</code> 的查询性能。
</div>

<h2 id="use-cases">三大经典工程场景</h2>
<ol>
  <li><strong>快速映射查找：</strong>域名解析（DNS）、路由表、用户信息索引。</li>
  <li><strong>防止重复（去重）：</strong>爬虫已访问 URL 集合、投票防重、两数之和算法。</li>
  <li><strong>结果缓存（Caching）：</strong>服务端把热点页面或计算结果缓存在字典 / Redis 中，避免重复查库。</li>
</ol>

<h2 id="python-dict">Python dict 实用技巧</h2>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>def two_sum(nums: list[int], target: int) -> tuple[int, int] | None:
    """利用哈希表将 O(n²) 暴力匹配优化为 O(n) 一次遍历。"""
    seen: dict[int, int] = {}
    for idx, num in enumerate(nums):
        need = target - num
        if need in seen:
            return seen[need], idx
        seen[num] = idx
    return None

print(two_sum([2, 7, 11, 15], 9))  # (0, 1)</code></pre>
</div>
''',
    },
    {
        "slug": "bfs-dijkstra",
        "legacy_paths": [],
        "number": "06",
        "title": "图论 · 广度优先搜索与最短路径",
        "short_title": "BFS 与最短路径",
        "category": "data-structure",
        "category_label": "数据结构与图论",
        "chip_variant": "emerald",
        "tag": "O(V + E)",
        "read_time": "7 分钟",
        "updated_at": "2026-11-27",
        "summary": "用邻接表建模关系网络，掌握队列驱动的 BFS 无权最短路与堆优化的 Dijkstra 正权最短路。",
        "toc": [
            {"id": "graph-model", "title": "如何用代码表示一张图"},
            {"id": "bfs", "title": "广度优先搜索（BFS）与队列"},
            {"id": "dijkstra", "title": "带权图：Dijkstra 算法"},
            {"id": "summary", "title": "BFS vs Dijkstra 速查表"},
        ],
        "body_html": '''
<h2 id="graph-model">如何用代码表示一张图</h2>
<p>图（Graph）由<strong>节点（Vertex）</strong>和连接节点的<strong>边（Edge）</strong>组成。在 Python 中，最简洁高效的图建模方式就是用字典表示<strong>邻接表</strong>：</p>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>graph = {
    "start": ["a", "b"],
    "a": ["fin"],
    "b": ["a", "fin"],
    "fin": [],
}</code></pre>
</div>

<h2 id="bfs">广度优先搜索（BFS）与队列</h2>
<p>广度优先搜索（Breadth-First Search）像水波一样从起点逐层向外扩散：先检查一度关系，再检查二度关系。正因为按层推进，BFS 首次到达目标时找到的一定是<strong>边数最少的最短路径</strong>。</p>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>from collections import deque

def bfs_shortest_path(graph: dict[str, list[str]], start: str, goal: str) -> list[str] | None:
    queue = deque([[start]])
    visited = {start}

    while queue:
        path = queue.popleft()
        node = path[-1]
        if node == goal:
            return path
        for neighbor in graph.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(path + [neighbor])
    return None</code></pre>
</div>
<p>时间复杂度为 <strong><code>O(V + E)</code></strong>（每个顶点入队一次、每条边检查一次）。务必维护 <code>visited</code> 集合，否则遇到环图会陷入死循环。</p>

<h2 id="dijkstra">带权图：Dijkstra 算法</h2>
<p>如果每条边有不同的通行耗时（正权重），BFS 就不适用了，需要改用 <strong>Dijkstra 算法</strong>：使用最小堆（<code>heapq</code>）每次弹出当前总开销最小的未确定节点，并对其邻居执行松弛操作（Relaxation）。</p>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>import heapq

def dijkstra(graph: dict[str, list[tuple[str, int]]], start: str) -> dict[str, int]:
    dist = {start: 0}
    heap = [(0, start)]

    while heap:
        cost, u = heapq.heappop(heap)
        if cost > dist.get(u, float("inf")):
            continue
        for v, weight in graph.get(u, []):
            new_cost = cost + weight
            if new_cost < dist.get(v, float("inf")):
                dist[v] = new_cost
                heapq.heappush(heap, (new_cost, v))
    return dist</code></pre>
</div>

<h2 id="summary">BFS vs Dijkstra 速查表</h2>
<div class="table-responsive">
  <table class="table">
    <thead>
      <tr><th>算法</th><th>适用图类型</th><th>核心数据结构</th><th>复杂度</th></tr>
    </thead>
    <tbody>
      <tr><td>BFS</td><td>无权图（每步代价相同）</td><td>双端队列 <code>deque</code></td><td><code>O(V + E)</code></td></tr>
      <tr><td>Dijkstra</td><td>正权图（无负权边）</td><td>优先队列 <code>heapq</code></td><td><code>O((V + E) log V)</code></td></tr>
      <tr><td>Bellman-Ford</td><td>含负权边的图</td><td>边松弛循环</td><td><code>O(V · E)</code></td></tr>
    </tbody>
  </table>
</div>
''',
    },
    {
        "slug": "python-flask-cheatsheet",
        "legacy_paths": [],
        "number": "07",
        "title": "后端 · Python 与 Flask 轻量服务实践",
        "short_title": "Python 与 Flask 实践",
        "category": "engineering",
        "category_label": "工程与后端实践",
        "chip_variant": "purple",
        "tag": "Python 3.12 · uv",
        "read_time": "6 分钟",
        "updated_at": "2026-11-27",
        "summary": "总结个人站后端高频实践：uv 依赖管理、Blueprint 路由拆分、Jinja 全局上下文与 Gunicorn 生产部署。",
        "toc": [
            {"id": "uv-env", "title": "用 uv 管理依赖与锁定环境"},
            {"id": "blueprint", "title": "Blueprint 与模板上下文规范"},
            {"id": "security", "title": "Session 密钥与安全习惯"},
            {"id": "gunicorn", "title": "Gunicorn + 健康检查上线清单"},
        ],
        "body_html": '''
<h2 id="uv-env">用 uv 管理依赖与锁定环境</h2>
<p>相比传统的 <code>pip + requirements.txt</code>，<code>uv</code> 通过 <code>pyproject.toml</code> 与 <code>uv.lock</code> 实现了毫秒级依赖解析与可复现构建，非常适合中小型 Python Web 项目与 Docker 多阶段构建。</p>
<div class="code-block">
  <div class="code-block-header"><span>bash</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code># 同步锁定环境并运行测试
uv sync --frozen
uv run python -m unittest discover -s tests -v

# 添加新依赖并更新 lockfile
uv add flask-login gunicorn</code></pre>
</div>

<h2 id="blueprint">Blueprint 与模板上下文规范</h2>
<p>随着接口增多，按业务域拆分为独立 <code>Blueprint</code>（如首页路由、文件分享、邮件通知）能让项目结构清晰易维护。跨页面共享的配置（如站点备案号、当前年份）则应通过 <code>@app.context_processor</code> 统一注入，避免每个路由重复传参。</p>
<div class="code-block">
  <div class="code-block-header"><span>python</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>@app.context_processor
def inject_site_globals():
    return {
        "site_beian": os.y.data2.get("BEIAN", ""),
        "current_year": time.strftime("%Y"),
    }</code></pre>
</div>

<h2 id="security">Session 密钥与安全习惯</h2>
<ul>
  <li><strong>拒绝硬编码密钥：</strong>生产环境 <code>app.secret_key</code> 应从只读密钥文件（如 <code>/run/secrets/...</code>）或环境变量注入至少 32 字节随机密钥。</li>
  <li><strong>密码存储：</strong>始终使用 <code>bcrypt</code> / <code>argon2</code> 加盐哈希，绝不存明文。</li>
  <li><strong>静态资源 MIME：</strong>在精简 Linux 容器中主动注册 <code>image/webp</code> 等现代格式，确保浏览器正确缓存与渲染。</li>
</ul>

<h2 id="gunicorn">Gunicorn + 健康检查上线清单</h2>
<div class="note-callout note-callout--tip">
  <strong>上线核对：</strong>开发期用 <code>flask run</code>，生产环境务必由 <code>gunicorn</code> 托管 WSGI 应用，并配合 Dockerfile <code>HEALTHCHECK</code> 与 Nginx 反向代理处理 HTTPS 终结与静态缓存。
</div>
''',
    },
    {
        "slug": "linux-docker-nginx",
        "legacy_paths": [],
        "number": "08",
        "title": "运维 · Linux、Docker 与 Nginx 速查手册",
        "short_title": "Linux / Docker / Nginx 速查",
        "category": "engineering",
        "category_label": "工程与后端实践",
        "chip_variant": "purple",
        "tag": "DevOps · HTTPS",
        "read_time": "6 分钟",
        "updated_at": "2026-11-27",
        "summary": "个人服务器日常高频命令与配置模板：Docker Compose 排障、日志轮转、Nginx HTTPS 反代与 WebSocket 透传。",
        "toc": [
            {"id": "docker-ops", "title": "Docker 容器排障与日志轮转"},
            {"id": "nginx-proxy", "title": "Nginx HTTPS 反向代理标准模板"},
            {"id": "linux-diag", "title": "Linux 端口、磁盘与进程速查"},
        ],
        "body_html": '''
<h2 id="docker-ops">Docker 容器排障与日志轮转</h2>
<p>长期运行的服务如果不限制 Docker 日志大小，很容易悄悄撑爆系统盘。建议在 <code>docker-compose.yaml</code> 中为每个服务加上日志轮转策略：</p>
<div class="code-block">
  <div class="code-block-header"><span>yaml</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>logging:
  driver: json-file
  options:
    max-size: "100m"
    max-file: "3"</code></pre>
</div>
<div class="code-block">
  <div class="code-block-header"><span>bash</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code># 常用排障三板斧
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
docker logs --tail 50 -f flask_myend_
docker restart flask_myend_</code></pre>
</div>

<h2 id="nginx-proxy">Nginx HTTPS 反向代理标准模板</h2>
<p>同时支持普通 HTTP 接口与 WebSocket 升级请求的推荐 Nginx 配置：</p>
<div class="code-block">
  <div class="code-block-header"><span>nginx</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code>server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name example.com;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://127.0.0.1:31002;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}</code></pre>
</div>

<h2 id="linux-diag">Linux 端口、磁盘与进程速查</h2>
<div class="code-block">
  <div class="code-block-header"><span>bash</span><button type="button" class="code-copy-btn" data-copy-code>复制代码</button></div>
  <pre><code># 查看监听端口与占用进程
ss -tulnp

# 排查大文件与磁盘占用
df -h && du -sh /* 2>/dev/null | sort -hr | head -n 10

# 验证 Nginx 配置并热重载
nginx -t && nginx -s reload</code></pre>
</div>
''',
    },
]


NOTES_BY_SLUG: dict[str, dict] = {note["slug"]: note for note in NOTES}
LEGACY_NOTE_MAP: dict[str, str] = {
    legacy: note["slug"]
    for note in NOTES
    for legacy in note.get("legacy_paths", [])
}


def get_all_notes() -> list[dict]:
    return NOTES


def get_note_with_neighbors(slug: str) -> tuple[dict | None, dict | None, dict | None]:
    for idx, note in enumerate(NOTES):
        if note["slug"] == slug:
            prev_note = NOTES[idx - 1] if idx > 0 else None
            next_note = NOTES[idx + 1] if idx + 1 < len(NOTES) else None
            return note, prev_note, next_note
    return None, None, None
