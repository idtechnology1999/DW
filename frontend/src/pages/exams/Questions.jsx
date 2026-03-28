import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, ArrowLeft } from 'lucide-react'
import { getQuestions, addQuestion, updateQuestion, deleteQuestion } from '../../api/exams'
import Modal from '../../components/UI/Modal'
import { Spinner, PageLoader } from '../../components/UI/Loader'

const OPTIONS = ['A', 'B', 'C', 'D']

export default function Questions() {
  const { id: examId } = useParams()
  const qc = useQueryClient()
  const [modal, setModal] = useState(null) // null | { mode: 'add' | 'edit', data? }
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['questions', examId],
    queryFn: () => getQuestions(examId).then((r) => r.data?.data || []),
  })

  const questions = Array.isArray(data) ? data : []

  const invalidate = () => qc.invalidateQueries({ queryKey: ['questions', examId] })

  const addMutation = useMutation({
    mutationFn: (d) => addQuestion(examId, d),
    onSuccess: () => { toast.success('Question added'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to add'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => updateQuestion(id, d),
    onSuccess: () => { toast.success('Question updated'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to update'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteQuestion(id),
    onSuccess: () => { toast.success('Question deleted'); invalidate(); setDeleteTarget(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to delete'),
  })

  if (isLoading) return <PageLoader />

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/exams" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '6px', textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Back to Exams
          </Link>
          <h2 className="page-title">Exam Questions</h2>
          <p className="page-subtitle">{questions.length} question{questions.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ mode: 'add' })}>
          <Plus size={16} /> Add Question
        </button>
      </div>

      <div className="card">
        {questions.length === 0 ? (
          <div className="empty-state"><p>No questions added yet for this exam.</p></div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '2px solid var(--color-border)' }}>
                <th style={{ padding: '10px 14px', textAlign: 'left', width: 40 }}>#</th>
                <th style={{ padding: '10px 14px', textAlign: 'left' }}>Question</th>
                <th style={{ padding: '10px 14px', textAlign: 'center', width: 120 }}>Correct Option</th>
                <th style={{ padding: '10px 14px', textAlign: 'right', width: 100 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q, i) => (
                <tr key={q.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 14px', color: 'var(--color-text-muted)' }}>{i + 1}</td>
                  <td style={{ padding: '12px 14px' }}>{q.question}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                    <strong>{q.correct_option}</strong>
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                      <button className="btn-icon" onClick={() => setModal({ mode: 'edit', data: q })}><Pencil size={14} /></button>
                      <button className="btn-icon danger" onClick={() => setDeleteTarget(q)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <QuestionModal
        isOpen={!!modal}
        mode={modal?.mode}
        data={modal?.data}
        onClose={() => setModal(null)}
        onSubmit={(d) => {
          if (modal?.mode === 'edit') updateMutation.mutate({ id: modal.data.id, ...d })
          else addMutation.mutate(d)
        }}
        loading={addMutation.isPending || updateMutation.isPending}
      />

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Question"
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
            <button className="btn btn-danger" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
          </>
        }
      >
        <p>Delete this question? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

function QuestionModal({ isOpen, mode, data, onClose, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm()

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit Question' : 'Add Question'}
      size="lg"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" form="question-form" type="submit" disabled={loading}>
            {loading ? <Spinner size={14} /> : null} {mode === 'edit' ? 'Save Changes' : 'Add Question'}
          </button>
        </>
      }
    >
      <form id="question-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-group">
          <label className="form-label required">Question:</label>
          <textarea
            className={`form-control${errors.question ? ' error' : ''}`}
            rows={3}
            defaultValue={data?.question || ''}
            {...register('question', { required: 'Question text is required' })}
          />
          {errors.question && <span className="form-error">{errors.question.message}</span>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
          {OPTIONS.map((opt) => {
            const fieldKey = `option_${opt.toLowerCase()}`
            return (
              <div key={opt} className="form-group">
                <label className="form-label required">Option {opt}:</label>
                <input
                  className={`form-control${errors[fieldKey] ? ' error' : ''}`}
                  defaultValue={data?.[fieldKey] || ''}
                  {...register(fieldKey, { required: `Option ${opt} is required` })}
                />
              </div>
            )
          })}
        </div>

        <div className="form-group">
          <label className="form-label required">Correct Answer:</label>
          <select
            className={`form-control${errors.correct_option ? ' error' : ''}`}
            defaultValue={data?.correct_option || ''}
            {...register('correct_option', { required: 'Correct answer is required' })}
          >
            <option value="">Select correct option</option>
            {OPTIONS.map((opt) => (
              <option key={opt} value={opt}>Option {opt}</option>
            ))}
          </select>
          {errors.correct_option && <span className="form-error">{errors.correct_option.message}</span>}
        </div>
      </form>
    </Modal>
  )
}
