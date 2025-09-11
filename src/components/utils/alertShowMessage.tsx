import { OctagonAlert, ShieldAlert } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';

interface AlertShowMessageType {
  title: string;
  description?: string;
  statusAlertMessage: 'error' | 'warning';
  onClose?: () => void;
}

export default function AlertShowMessage({
  title,
  description,
  statusAlertMessage,
  onClose,
}: AlertShowMessageType) {
  const config = {
    error: {
      bgClass: 'bg-red-500',
      icon: <OctagonAlert className="h-4 w-4" color="white" />,
      textClass: 'text-white',
    },
    warning: {
      bgClass: 'bg-amber-500/10 dark:bg-amber-600/30',
      icon: <ShieldAlert className="h-4 w-4 !text-amber-500" />,
      textClass: 'text-amber-700 dark:text-amber-300',
    },
  };

  const { bgClass, icon, textClass } = config[statusAlertMessage];

  return (
    <Alert className={`${bgClass} border-none my-5 relative`}>
      {icon}
      <AlertTitle>
        <p className={textClass}>{title}</p>
      </AlertTitle>
      {description && (
        <AlertDescription>
          <p className={textClass}>{description}</p>
        </AlertDescription>
      )}

      <button
        onClick={onClose}
        className="absolute top-0 right-4 text-xl font-bold cursor-pointer "
      >
        ×
      </button>
    </Alert>
  );
}
