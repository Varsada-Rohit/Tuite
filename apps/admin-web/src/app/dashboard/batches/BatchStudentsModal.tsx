'use client';

import React from 'react';
import type { StudentProfile } from '@tuite/shared-types';
import { Modal } from '@/components/ui/Modal';

interface BatchStudentsModalProps {
  batch: { id: string; name: string } | null;
  students: StudentProfile[];
  isLoading: boolean;
  onClose: () => void;
}

export function BatchStudentsModal({ batch, students, isLoading, onClose }: BatchStudentsModalProps) {
  return (
    <Modal
      isOpen={!!batch}
      onClose={onClose}
      title={batch ? `Students — ${batch.name}` : ''}
      maxWidth="560px"
    >
      {isLoading ? (
        <p style={{ color: 'var(--tuite-gray-500)', fontSize: '14px', textAlign: 'center', padding: 'var(--tuite-space-lg) 0' }}>
          Loading…
        </p>
      ) : students.length === 0 ? (
        <p style={{ color: 'var(--tuite-gray-400)', fontSize: '14px', textAlign: 'center', padding: 'var(--tuite-space-lg) 0' }}>
          No students enrolled in this batch.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <p style={{ fontSize: '12px', color: 'var(--tuite-gray-400)', marginBottom: 'var(--tuite-space-md)' }}>
            {students.length} student{students.length !== 1 ? 's' : ''}
          </p>
          {students.map((s, i) => (
            <div
              key={s.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderTop: i === 0 ? 'none' : '1px solid var(--tuite-border)',
              }}
            >
              <div>
                <div style={{ fontWeight: 500, fontSize: '14px', color: 'var(--tuite-gray-900)' }}>{s.fullName}</div>
                {s.phone && (
                  <div style={{ fontSize: '12px', color: 'var(--tuite-gray-400)', marginTop: '2px' }}>{s.phone}</div>
                )}
              </div>
              {(s.parentName || s.parentPhone) && (
                <div style={{ textAlign: 'right' }}>
                  {s.parentName && (
                    <div style={{ fontSize: '13px', color: 'var(--tuite-gray-600)' }}>{s.parentName}</div>
                  )}
                  {s.parentPhone && (
                    <div style={{ fontSize: '12px', color: 'var(--tuite-gray-400)', marginTop: '2px' }}>{s.parentPhone}</div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
