import PropTypes from 'prop-types';
import { List, Typography, Box, Paper, IconButton } from '@mui/material';
import { styled } from '@mui/system';
import CloseIcon from '@mui/icons-material/Close';
import { useState } from 'react';
import { motion } from 'framer-motion';

const ScrollNavigator = ({ selectedItems, setSelectedItems, activeArticle, setActiveArticle, setSelectionModal, setOpen }) => {
    const [hoveredItemId, setHoveredItemId] = useState(null);

    const handleItemClick = item => {
        setActiveArticle(item);
    };

    const handleRemoveItem = (item, event) => {
        event.stopPropagation();
        const filteredItems = selectedItems.filter(i => i.articleId !== item.articleId);
        if (filteredItems.length > 0) {
            setSelectionModal([]);
            setSelectedItems([]);
            setOpen(false);
        } else {
            setSelectedItems(filteredItems);
        }
    };

    return (
        <Box
            component={Paper}
            sx={{
                width: '160px',
                height: '250px',
                overflow: 'hidden',
                boxShadow: 3,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'primary.main',
            }}>
            <StyledList>
                {selectedItems.map(item => (
                    <motion.div
                        key={item.articleId}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                        <StyledListItem
                            onClick={() => handleItemClick(item)}
                            active={activeArticle?.articleId === item.articleId}
                            onMouseEnter={() => setHoveredItemId(item.articleId)}
                            onMouseLeave={() => setHoveredItemId(null)}
                            sx={{
                                backgroundColor: activeArticle?.articleId === item.articleId && 'primary.main',
                                color: activeArticle?.articleId === item.articleId && 'primary.contrastText',
                            }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    width: '100%',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}>
                                <Typography variant='body2' sx={{ fontSize: '0.8em', fontWeight: 500 }}>
                                    {item.articleId}
                                </Typography>

                                {hoveredItemId === item.articleId && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.2 }}>
                                        <StyledIconButton onClick={event => handleRemoveItem(item, event)} size='small'>
                                            <CloseIcon fontSize='small' />
                                        </StyledIconButton>
                                    </motion.div>
                                )}
                            </Box>
                            <Typography
                                variant='caption'
                                sx={{
                                    fontWeight: 600,
                                    fontSize: '0.7em',
                                    opacity: 0.8,
                                }}>
                                {item.publicationInfo.name}
                            </Typography>
                        </StyledListItem>
                    </motion.div>
                ))}
            </StyledList>
        </Box>
    );
};

const StyledListItem = styled(Box, {
    shouldForwardProp: prop => prop !== 'active',
})(({ active }) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: '8px 10px',
    margin: '4px',
    borderRadius: '6px',
    cursor: 'pointer',
    boxShadow: active ? '0 2px 6px rgba(0,0,0,0.2)' : 'none',
    transition: 'all 0.2s ease-in-out',
}));

const StyledList = styled(List)({
    height: '100%',
    padding: '0px',
    margin: 0,
    overflowY: 'auto',
    scrollbarWidth: 'none',
    '&::-webkit-scrollbar': {
        display: 'none',
    },
});

const StyledIconButton = styled(IconButton)({
    padding: 2,
});

ScrollNavigator.propTypes = {
    selectedItems: PropTypes.arrayOf(
        PropTypes.shape({
            articleId: PropTypes.string.isRequired,
            publicationInfo: PropTypes.shape({
                name: PropTypes.string.isRequired,
            }),
        })
    ).isRequired,
    setSelectedItems: PropTypes.func.isRequired,
    activeArticle: PropTypes.object,
    setActiveArticle: PropTypes.func.isRequired,
    setSelectionModal: PropTypes.func,
    setOpen: PropTypes.func,
};

export default ScrollNavigator;
