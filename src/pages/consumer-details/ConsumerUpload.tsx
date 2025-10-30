import React from 'react';
import { useParams } from 'react-router-dom';
import ConsumerGenerationUploadInterface from '../../components/core/table/ConsumerGenerationUploadInterface';

const ConsumerUpload = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="min-h-dvh bg-neutral-100 dark:bg-neutral-900 p-4">
      <ConsumerGenerationUploadInterface
        entityLabel="Consumer Generation"
        fileCategory="consumer-generation"
        consumerId={id || ''}
        title="Upload Consumer Generation Data"
      />
    </div>
  );
};

export default ConsumerUpload; 