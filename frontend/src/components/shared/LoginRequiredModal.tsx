import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Modal from './Modal';
import Button from './Button';

interface LoginRequiredModalProps {
  onClose: () => void;
}

const LoginRequiredModal: React.FC<LoginRequiredModalProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = () => {
    onClose();
    // ログイン後に元のページへ戻れるよう、今いる場所を渡す
    navigate('/login', { state: { from: location } });
  };

  return (
    <Modal isOpen onClose={onClose} title="ログインしてください" size="sm">
      <p className="text-secondary-600 mb-6">カートに商品を追加するには、ログインが必要です。</p>
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>閉じる</Button>
        <Button onClick={handleLogin}>ログインする</Button>
      </div>
    </Modal>
  );
};

export default LoginRequiredModal;
