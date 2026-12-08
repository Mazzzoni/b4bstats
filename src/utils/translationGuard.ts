// Browser page translation (Chrome, Edge, Safari) replaces React's text nodes with its own <font> wrappers.
// When React later removes or inserts next to a node it rendered, that node may no longer be a child of the
// parent React remembers, and the DOM call throws NotFoundError, which takes the whole page down
// (facebook/react#11538). Skip those calls instead: the translated page keeps working, and nothing changes
// for an untranslated page, where the node is always a child.
export function guardAgainstPageTranslation(proto: Pick<Node, 'removeChild' | 'insertBefore'>) {
  const removeChild = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child) as T;
  };
  const insertBefore = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, child: Node | null): T {
    if (child && child.parentNode !== this) return node;
    return insertBefore.call(this, node, child) as T;
  };
}
