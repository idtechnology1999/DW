import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { getPosts, deletePost } from '../../api/blog'
import Table from '../../components/UI/Table'
import SearchInput from '../../components/UI/SearchInput'
import Pagination from '../../components/UI/Pagination'
import Modal from '../../components/UI/Modal'
import { formatDate, truncate } from '../../utils/helpers'

export default function Posts() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const perPage = 20

  const { data, isLoading } = useQuery({
    queryKey: ['posts', { search, page }],
    queryFn: () => getPosts({ search, page, per_page: perPage }).then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deletePost(id),
    onSuccess: () => {
      toast.success('Post deleted')
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const posts = data?.data || data?.posts || []
  const total = data?.total || data?.meta?.total || posts.length

  const columns = [
    {
      key: 'image',
      label: '',
      thStyle: { width: '60px' },
      render: (v, r) => {
        const IMG_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
          ? 'http://localhost/DW/uploads/blogposts/'
          : '/uploads/blogposts/'
        return v ? (
          <img src={`${IMG_BASE}${v}`} alt={r.title} style={{ width: 44, height: 44, borderRadius: '6px', objectFit: 'cover' }} onError={(e) => { e.target.style.display='none' }} />
        ) : (
          <div style={{ width: 44, height: 44, borderRadius: '6px', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>📝</div>
        )
      },
    },
    {
      key: 'title',
      label: 'Title',
      render: (v, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{truncate(v, 60)}</div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
            {r.category || 'Uncategorized'} · By {r.author || r.author_name || '—'}
          </div>
        </div>
      ),
    },
    { key: 'date', label: 'Date', render: (v) => formatDate(v) },
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right' }, tdStyle: { textAlign: 'right' },
      render: (id, row) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <Link to={`/blog/${id}/edit`} className="btn-icon"><Pencil size={14} /></Link>
          <button className="btn-icon danger" onClick={() => setDeleteTarget(row)}><Trash2 size={14} /></button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Blog Posts</h2>
          <p className="page-subtitle">Manage blog content</p>
        </div>
        <Link to="/blog/add" className="btn btn-primary"><Plus size={16} /> Add Post</Link>
      </div>

      <div className="card">
        <div className="card-header">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search posts..." />
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{total} post{total !== 1 ? 's' : ''}</span>
        </div>
        <Table columns={columns} data={posts} loading={isLoading} emptyMessage="No blog posts found." />
        <div style={{ padding: '0 16px' }}>
          <Pagination page={page} total={total} perPage={perPage} onChange={setPage} />
        </div>
      </div>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Post" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete <strong>{deleteTarget?.title}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}
