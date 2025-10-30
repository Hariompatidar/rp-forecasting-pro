import React from "react";
import { useSelector, useDispatch } from "react-redux";
import DraggableModal from "../common/DraggableModal";
import { RootState } from "../../slices/store";
import { closeModal } from "../../slices/modelSlice";
// import AddAreaForm from "../../pages/Area/AddAreaForm";
// import AddMemberForm from "../../pages/Member/AddMemberForm";

interface ModalType {
  [key: string]: React.ComponentType<any>;
}

const modalTypes: ModalType = {
  confirmation: DraggableModal,
  // "add-area-modal": AddAreaForm,
  // "add-member-modal": AddMemberForm,
  // Add more modal types here, e.g., form: FormModal
};

const ModalManager: React.FC = () => {
  const dispatch = useDispatch();
  const modals = useSelector((state: RootState) => state.modals.modals);

  const renderModalContent = (modal: any) => {
    const ModalComponent = modalTypes[modal.type];
    
    if (ModalComponent) {
      // For form components like AddAreaForm and AddMemberForm, wrap them in DraggableModal
      if (modal.type === 'add-area-modal' || modal.type === 'add-member-modal') {
        return (
          <DraggableModal
            id={modal.id}
            onClose={() => dispatch(closeModal(modal.id))}
            initialPosition={modal.position}
            zIndex={modal.zIndex}
            title={modal.props.title}
            icon={modal.props.icon}
          >
            <ModalComponent
              onClose={() => dispatch(closeModal(modal.id))}
              onSuccess={() => {
                dispatch(closeModal(modal.id));
                // Refresh the data after successful creation
                // The RTK Query cache will automatically invalidate and refetch
              }}
              {...modal.props}
            />
          </DraggableModal>
        );
      }
      
      return (
        <ModalComponent
          onClose={() => dispatch(closeModal(modal.id))}
          onSuccess={() => {
            dispatch(closeModal(modal.id));
            // Refresh the data after successful creation
            // The RTK Query cache will automatically invalidate and refetch
          }}
          {...modal.props}
        />
      );
    }

    // Default to DraggableModal for unknown types
    return (
      <DraggableModal
        id={modal.id}
        onClose={() => dispatch(closeModal(modal.id))}
        initialPosition={modal.position}
        zIndex={modal.zIndex}
        {...modal.props}
      />
    );
  };

  return (
    <>
      {modals.map((modal) => (
        <div key={modal.id}>
          {renderModalContent(modal)}
        </div>
      ))}
    </>
  );
};

export default ModalManager;