import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
  Plus, Pencil, Trash2, ChevronDown, ChevronRight,
  Video, ArrowLeft, FolderOpen
} from 'lucide-react'
import {
  getCurriculum, createSection, updateSection, deleteSection,
  createLecture, updateLecture, deleteLecture
} from '../../api/courses'
import Modal from '../../components/UI/Modal'
import { Spinner, PageLoader } from '../../components/UI/Loader'

export default function Curriculum() {
  const { id: courseId } = useParams()
  const queryClient = useQueryClient()
  const [expandedSections, setExpandedSections] = useState({})
  const [sectionModal, setSectionModal] = useState(null) // null | {mode:'add'|'edit', data?}
  const [lectureModal, setLectureModal] = useState(null) // null | {mode:'add'|'edit', sectionId?, data?}
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['curriculum', courseId],
    queryFn: () => getCurriculum(courseId).then((r) => r.data?.data || r.data),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['curriculum', courseId] })

  const createSectionMutation = useMutation({
    mutationFn: (d) => createSection(courseId, d),
    onSuccess: () => { toast.success('Section added'); invalidate(); setSectionModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to add section'),
  })

  const updateSectionMutation = useMutation({
    mutationFn: ({ id, ...d }) => updateSection(id, d),
    onSuccess: () => { toast.success('Section updated'); invalidate(); setSectionModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to update'),
  })

  const deleteSectionMutation = useMutation({
    mutationFn: (id) => deleteSection(id),
    onSuccess: () => { toast.success('Section deleted'); invalidate(); setDeleteConfirm(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to delete'),
  })

  const createLectureMutation = useMutation({
    mutationFn: (d) => createLecture(courseId, d),
    onSuccess: () => { toast.success('Lecture added'); invalidate(); setLectureModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to add lecture'),
  })

  const updateLectureMutation = useMutation({
    mutationFn: ({ id, ...d }) => updateLecture(id, d),
    onSuccess: () => { toast.success('Lecture updated'); invalidate(); setLectureModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to update'),
  })

  const deleteLectureMutation = useMutation({
    mutationFn: (id) => deleteLecture(id),
    onSuccess: () => { toast.success('Lecture deleted'); invalidate(); setDeleteConfirm(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to delete'),
  })

  const sections = data?.sections || data || []

  if (isLoading) return <PageLoader />

  const toggleSection = (id) => setExpandedSections((s) => ({ ...s, [id]: !s[id] }))

  return (
    <div style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <div>
          <Link to="/courses" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '6px', textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Back to Courses
          </Link>
          <h2 className="page-title">Course Curriculum</h2>
        </div>
        <button className="btn btn-primary" onClick={() => setSectionModal({ mode: 'add' })}>
          <Plus size={16} /> Add Section
        </button>
      </div>

      {sections.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <FolderOpen size={40} strokeWidth={1} />
            <p>No sections yet. Add a section to get started.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sections.map((section, si) => (
            <div key={section.id} className="card">
              {/* Section Header */}
              <div style={{
                padding: '14px 16px',
                display: 'flex', alignItems: 'center', gap: '10px',
                cursor: 'pointer', userSelect: 'none',
                borderBottom: expandedSections[section.id] ? '1px solid var(--color-border)' : 'none',
              }}
                onClick={() => toggleSection(section.id)}
              >
                <button className="btn-icon" style={{ padding: 0 }} onClick={(e) => { e.stopPropagation(); toggleSection(section.id) }}>
                  {expandedSections[section.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                <span style={{ flex: 1, fontWeight: 600, fontSize: '14px' }}>
                  Section {si + 1}: {section.title}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  {section.lectures?.length || 0} lectures
                </span>
                <div style={{ display: 'flex', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
                  <button className="btn-icon" title="Add Lecture" onClick={() => setLectureModal({ mode: 'add', sectionId: section.id })}>
                    <Plus size={14} />
                  </button>
                  <button className="btn-icon" title="Edit" onClick={() => setSectionModal({ mode: 'edit', data: section })}>
                    <Pencil size={14} />
                  </button>
                  <button className="btn-icon danger" title="Delete" onClick={() => setDeleteConfirm({ type: 'section', id: section.id, name: section.title })}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Lectures */}
              {expandedSections[section.id] && (
                <div>
                  {(!section.lectures || section.lectures.length === 0) ? (
                    <div style={{ padding: '16px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '13px' }}>
                      No lectures yet.{' '}
                      <button style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600 }}
                        onClick={() => setLectureModal({ mode: 'add', sectionId: section.id })}>
                        Add one
                      </button>
                    </div>
                  ) : (
                    section.lectures.map((lecture, li) => (
                      <div key={lecture.id} style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '10px 16px 10px 44px',
                        borderBottom: li < section.lectures.length - 1 ? '1px solid var(--color-border)' : 'none',
                      }}>
                        <Video size={14} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                        <span style={{ flex: 1, fontSize: '13px' }}>
                          {li + 1}. {lecture.title}
                        </span>
                        {lecture.duration && (
                          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{lecture.duration}</span>
                        )}
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button className="btn-icon" title="Edit" onClick={() => setLectureModal({ mode: 'edit', data: lecture, sectionId: section.id })}>
                            <Pencil size={13} />
                          </button>
                          <button className="btn-icon danger" title="Delete" onClick={() => setDeleteConfirm({ type: 'lecture', id: lecture.id, name: lecture.title })}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Section Modal */}
      <SectionModal
        isOpen={!!sectionModal}
        mode={sectionModal?.mode}
        data={sectionModal?.data}
        onClose={() => setSectionModal(null)}
        onSubmit={(d) => {
          if (sectionModal?.mode === 'edit') {
            updateSectionMutation.mutate({ id: sectionModal.data.id, ...d })
          } else {
            createSectionMutation.mutate(d)
          }
        }}
        loading={createSectionMutation.isPending || updateSectionMutation.isPending}
      />

      {/* Lecture Modal */}
      <LectureModal
        isOpen={!!lectureModal}
        mode={lectureModal?.mode}
        data={lectureModal?.data}
        sectionId={lectureModal?.sectionId}
        onClose={() => setLectureModal(null)}
        onSubmit={(d) => {
          if (lectureModal?.mode === 'edit') {
            updateLectureMutation.mutate({ id: lectureModal.data.id, ...d })
          } else {
            createLectureMutation.mutate({ ...d, section_id: lectureModal.sectionId })
          }
        }}
        loading={createLectureMutation.isPending || updateLectureMutation.isPending}
      />

      {/* Delete Confirm */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title={`Delete ${deleteConfirm?.type === 'section' ? 'Section' : 'Lecture'}`}
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
            <button
              className="btn btn-danger"
              disabled={deleteSectionMutation.isPending || deleteLectureMutation.isPending}
              onClick={() => {
                if (deleteConfirm.type === 'section') deleteSectionMutation.mutate(deleteConfirm.id)
                else deleteLectureMutation.mutate(deleteConfirm.id)
              }}
            >
              Delete
            </button>
          </>
        }
      >
        <p>Delete <strong>{deleteConfirm?.name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

function SectionModal({ isOpen, mode, data, onClose, onSubmit, loading }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  useState(() => { if (data) reset(data) }, [data])
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'edit' ? 'Edit Section' : 'Add Section'} size="sm"
      footer={<>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" form="section-form" type="submit" disabled={loading}>
          {loading ? <Spinner size={14} /> : null} {mode === 'edit' ? 'Save' : 'Add'}
        </button>
      </>}
    >
      <form id="section-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-group">
          <label className="form-label required">Section Title</label>
          <input className={`form-control${errors.title ? ' error' : ''}`} defaultValue={data?.title || ''}
            {...register('title', { required: 'Title is required' })} />
          {errors.title && <span className="form-error">{errors.title.message}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-control" rows={3} defaultValue={data?.description || ''} {...register('description')} />
        </div>
      </form>
    </Modal>
  )
}

function LectureModal({ isOpen, mode, data, sectionId, onClose, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm()
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'edit' ? 'Edit Lecture' : 'Add Lecture'}
      footer={<>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" form="lecture-form" type="submit" disabled={loading}>
          {loading ? <Spinner size={14} /> : null} {mode === 'edit' ? 'Save' : 'Add'}
        </button>
      </>}
    >
      <form id="lecture-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-group">
          <label className="form-label required">Lecture Title</label>
          <input className={`form-control${errors.title ? ' error' : ''}`} defaultValue={data?.title || ''}
            {...register('title', { required: 'Title is required' })} />
          {errors.title && <span className="form-error">{errors.title.message}</span>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
          <div className="form-group">
            <label className="form-label">Duration</label>
            <input className="form-control" placeholder="e.g. 12:30" defaultValue={data?.duration || ''} {...register('duration')} />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-control" defaultValue={data?.type || 'video'} {...register('type')}>
              <option value="video">Video</option>
              <option value="article">Article</option>
              <option value="quiz">Quiz</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Video URL</label>
          <input className="form-control" placeholder="https://..." defaultValue={data?.video_url || ''} {...register('video_url')} />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-control" rows={3} defaultValue={data?.description || ''} {...register('description')} />
        </div>
      </form>
    </Modal>
  )
}
