import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getPost, createPost, updatePost } from '../../api/blog'
import FileUpload from '../../components/UI/FileUpload'
import { Spinner, PageLoader } from '../../components/UI/Loader'

const CATEGORIES = ['Technology', 'Business', 'Design', 'Programming', 'Career', 'Education', 'News', 'Other']

export default function AddPost() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [imageUrl, setImageUrl] = useState('')

  const { data: postData, isLoading } = useQuery({
    queryKey: ['post', id],
    queryFn: () => getPost(id).then((r) => r.data?.data || r.data),
    enabled: isEdit,
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (postData) {
      reset(postData)
      setImageUrl(postData.image || postData.thumbnail || '')
    }
  }, [postData, reset])

  const mutation = useMutation({
    mutationFn: (data) => isEdit ? updatePost(id, data) : createPost(data),
    onSuccess: () => {
      toast.success(isEdit ? 'Post updated!' : 'Post published!')
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      navigate('/blog')
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to save post'),
  })

  if (isLoading) return <PageLoader />

  return (
    <div style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">{isEdit ? 'Edit Post' : 'Add Blog Post'}</h2>
          <p className="page-subtitle">{isEdit ? 'Update post content' : 'Write a new blog post'}</p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit((d) => mutation.mutate({ ...d, image: imageUrl }))} noValidate>
            <div className="form-group">
              <label className="form-label required">Post Title</label>
              <input
                className={`form-control${errors.title ? ' error' : ''}`}
                placeholder="Enter post title..."
                {...register('title', { required: 'Title is required' })}
              />
              {errors.title && <span className="form-error">{errors.title.message}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 16px' }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" {...register('category')}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Author</label>
                <input className="form-control" placeholder="Author name" {...register('author')} />
              </div>

              <div className="form-group">
                <label className="form-label">Date</label>
                <input type="date" className="form-control" {...register('date')} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label required">Post Details / Content</label>
              <textarea
                className={`form-control${errors.details ? ' error' : ''}`}
                rows={14}
                placeholder="Write your post content here..."
                style={{ fontFamily: 'monospace', fontSize: '13px', lineHeight: 1.7 }}
                {...register('details', { required: 'Content is required' })}
              />
              {errors.details && <span className="form-error">{errors.details.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Featured Image</label>
              <FileUpload type="blog" accept="image/*" currentUrl={imageUrl} onUploaded={setImageUrl} />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <Spinner size={16} /> : null}
                {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Post'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/blog')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
