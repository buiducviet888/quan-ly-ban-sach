import { sachApi } from '../api/sachApi';

function SachReviewModal({ selectedBookDetail, bookReviews, onClose, onReloadBookReviews, onRefreshAllReviews }) {
    if (!selectedBookDetail) return null;

    const handleDeleteReview = async (maDanhGia) => {
        if (!window.confirm('Xóa đánh giá này?')) return;
        try {
            const { ok } = await sachApi.deleteDanhGia(maDanhGia);
            if (ok) {
                alert('Đã xóa đánh giá!');
                onReloadBookReviews(selectedBookDetail);
                onRefreshAllReviews();
            }
        } catch (err) {
            console.error('Lỗi xóa đánh giá:', err);
        }
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
            <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', width: '700px', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 5px 15px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
                    <h3 style={{ margin: 0, color: '#1e3c72' }}>📖 Quản Lý Đánh Giá Sách</h3>
                    <button onClick={onClose} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                        ✕ Đóng
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', backgroundColor: '#f8f9fa', padding: '12px 15px', borderRadius: '8px' }}>
                    <img
                        src={selectedBookDetail.anhBia?.startsWith('http') ? selectedBookDetail.anhBia : `/${selectedBookDetail.anhBia}`}
                        alt=""
                        style={{ width: '50px', height: '70px', objectFit: 'cover', borderRadius: '4px' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div>
                        <h4 style={{ margin: '0 0 4px 0', color: '#333', fontSize: '15px' }}>{selectedBookDetail.tieuDe || selectedBookDetail.TieuDe}</h4>
                        <span style={{ fontSize: '12px', color: '#666' }}>
                            ID Sách: #{selectedBookDetail.maSach || selectedBookDetail.MaSach} | Lượt xem: {selectedBookDetail.soLuotXem || 0}
                        </span>
                    </div>
                </div>

                <h4 style={{ color: '#1e3c72', borderBottom: '1px solid #ddd', paddingBottom: '8px', marginBottom: '15px' }}>
                    ⭐ Đánh Giá Từ Khách Hàng ({bookReviews.length})
                </h4>

                {bookReviews.length === 0 ? (
                    <p style={{ color: '#666', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
                        Chưa có đánh giá nào cho cuốn sách này.
                    </p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {bookReviews.map(rev => (
                            <div key={rev.maDanhGia} style={{ padding: '12px', backgroundColor: '#fff', borderRadius: '6px', border: '1px solid #eee', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <b>{rev.hoTenNguoiDung}</b>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{ fontSize: '12px', color: '#888' }}>{new Date(rev.ngayTao).toLocaleDateString()}</span>
                                        <button
                                            onClick={() => handleDeleteReview(rev.maDanhGia)}
                                            style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                </div>
                                <div style={{ color: '#f59e0b', fontSize: '13px', marginBottom: '4px' }}>{'⭐'.repeat(rev.soSao)}</div>
                                <p style={{ margin: 0, fontSize: '13px', color: '#444' }}>{rev.noiDungBinhLuan}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SachReviewModal;