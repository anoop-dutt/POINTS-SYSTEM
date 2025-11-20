// Global Socket.io client initialization
// This file is loaded on all pages for socket functionality

// Socket.io connection is handled in individual page scripts
// This file can be used for shared client-side utilities if needed

// Utility function to format numbers
function formatNumber(num) {
    return num || 0;
}

// Utility function to get placement emoji
function getPlacementEmoji(placement) {
    if (!placement) return '';
    const emojis = {
        1: '🥇',
        2: '🥈',
        3: '🥉'
    };
    return emojis[placement] || '';
}

// Export utilities (if using modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        formatNumber,
        getPlacementEmoji
    };
}

