export const formatPrice = (price) => {
  return `$${parseFloat(price).toFixed(2)}`;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getStatusColor = (status, type = 'order') => {
  const colors = {
    order: {
      pending: '#ffc107',
      confirmed: '#17a2b8',
      preparing: '#6c757d',
      shipped: '#007bff',
      delivered: '#28a745',
      cancelled: '#dc3545',
      returned: '#fd7e14'
    },
    booking: {
      pending: '#ffc107',
      confirmed: '#17a2b8',
      in_progress: '#6c757d',
      completed: '#28a745',
      cancelled: '#dc3545'
    },
    transport: {
      pending: '#ffc107',
      assigned: '#17a2b8',
      accepted: '#6c757d',
      picked_up: '#007bff',
      in_transit: '#6c757d',
      delivered: '#28a745',
      cancelled: '#dc3545'
    }
  };
  return colors[type]?.[status] || '#6c757d';
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const generateOrderNumber = () => {
  return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
};

export const calculateDiscount = (price, discountPercent) => {
  return price - (price * discountPercent / 100);
};