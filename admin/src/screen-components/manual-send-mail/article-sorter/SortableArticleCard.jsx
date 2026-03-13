import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import ArticleCard from "./ArticleCard";

const SortableArticleCard = ({
    id,
    item,
    expandedItems,
    expandedSimilar,
    expandedSimilarItems,
    onToggleExpanded,
    onToggleSimilar,
    onToggleSimilarItem,
}) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        paddingTop: 4,
        paddingBottom: 4,
        cursor: isDragging ? "grabbing" : "grab",
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <ArticleCard
                item={item}
                isDragging={isDragging}
                isExpanded={!!expandedItems[item?.main?.article_id]}
                expandedSimilar={expandedSimilar}
                expandedSimilarItems={expandedSimilarItems}
                onToggleExpanded={onToggleExpanded}
                onToggleSimilar={onToggleSimilar}
                onToggleSimilarItem={onToggleSimilarItem}
            />
        </div>
    );
};

export default SortableArticleCard;
