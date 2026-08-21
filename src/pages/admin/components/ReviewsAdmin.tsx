import { useState } from 'react';
import { useReviews } from '../../../context/ReviewsContext';
import { useProducts } from '../../../context/ProductsContext';
import { Star, CheckCircle, Trash2 } from 'lucide-react';

export default function ReviewsAdmin() {
  const { reviews, approveReview, deleteReview } = useReviews();
  const { products } = useProducts();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  const filteredReviews = reviews.filter(r => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : 'Unknown Product';
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Customer Reviews</h2>
          <p className="text-sm text-gray-400">Manage and approve reviews left by customers.</p>
        </div>
        <div className="flex gap-2 bg-[#111] p-1 rounded-xl border border-white/10">
          {(['all', 'pending', 'approved'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                filter === f ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#111] border border-white/10 rounded-3xl overflow-hidden">
        {filteredReviews.length === 0 ? (
          <div className="p-12 text-center">
            <Star className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No reviews found</h3>
            <p className="text-gray-400">There are currently no reviews matching this filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-black/50 text-gray-400 uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 font-bold">Customer & Date</th>
                  <th className="px-6 py-4 font-bold">Product</th>
                  <th className="px-6 py-4 font-bold">Rating</th>
                  <th className="px-6 py-4 font-bold">Review</th>
                  <th className="px-6 py-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredReviews.map(review => (
                  <tr key={review.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{review.authorName}</div>
                      <div className="text-xs text-gray-500">{new Date(review.date).toLocaleDateString()}</div>
                      <div className="mt-1">
                        {review.status === 'pending' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-500 border border-yellow-500/30 uppercase">Pending Approval</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-500/20 text-green-500 border border-green-500/30 uppercase">Approved</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-300 max-w-[200px] truncate">
                      {getProductName(review.productId)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex text-yellow-400">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} size={14} className={star <= review.rating ? "fill-yellow-400" : "text-gray-600"} />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <p className="line-clamp-2 text-gray-400" title={review.comment}>{review.comment}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {review.status === 'pending' && (
                          <button
                            onClick={() => approveReview(review.id)}
                            className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors tooltip-trigger"
                            title="Approve Review"
                          >
                            <CheckCircle size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this review?')) {
                              deleteReview(review.id);
                            }
                          }}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors tooltip-trigger"
                          title="Delete Review"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
