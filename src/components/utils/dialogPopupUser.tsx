import React, { useEffect, useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Switch } from '../ui/switch';
import {
  PencilIcon,
  UserIcon,
  BadgeIcon,
  MailIcon,
  MapIcon,
  LockIcon,
} from 'lucide-react';
import AlertShowMessage from './alertShowMessage';
import { useUtilsStore } from '@/store/global/utils';
import useAuthStore from '@/store/global/user';
import { toast } from 'sonner';
import { set } from 'date-fns';

const DialogPopupUser = () => {
  const [newUserDialogOpen, setNewUserDialogOpen] = useState(false);

  const [statusMessageForm, setStatusMessageForm] = useState<boolean>(false);
  const [titleAlert, setTitleAlert] = useState<string>('');
  const [descriptionAlert, setDescriptionAlert] = useState<string>('');
  const [statusMessageAlert, setStatusMessageAlert] = useState<
    'error' | 'warning'
  >('error');

  // state users
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [usernameForm, setUsernameForm] = useState<string>('');
  const [fullnameForm, setFullnameForm] = useState<string>('');
  const [emailForm, setEmailForm] = useState<string>('');
  const [passwordForm, setPasswordForm] = useState<string>('');
  const [isActiveForm, setIsActiveForm] = useState<boolean>(true);

  const dialogPopupNewUserModal = useUtilsStore((state) => state.dialogNewUser);
  const rolesDropdownList = useUtilsStore((state) => state.rolesList);
  const locationsList = useUtilsStore((state) => state.locationList);
  const getRolesList = useUtilsStore((state) => state.getFnRoles);
  const getFnLocationList = useUtilsStore((state) => state.getFnLocationBranch);
  const setDialogFNNewUserPopup = useUtilsStore(
    (state) => state.setFNewUserDialog
  );
  const createUser = useAuthStore((state) => state.postNewUser);
  const getUserListCard = useAuthStore((state) => state.getFnUserList);

  const handleAddNewSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const newUserData = {
      username: usernameForm,
      name: fullnameForm,
      email: emailForm,
      password: passwordForm,
      role: selectedRole,
      location_code: selectedLocation,
      is_active: isActiveForm,
    };
    const response = await createUser(newUserData);
    if (response.ok) {
      toast.success('Success! New user created successfully!');
      setDialogFNNewUserPopup(false);
      setUsernameForm('');
      setFullnameForm('');
      setPasswordForm('');
      setEmailForm('');
      setSelectedRole('');
      setSelectedLocation('');
      setIsActiveForm(true);
      getUserListCard();
    } else {
      toast.error('Error! Something went wrong while creating the user!');
      setStatusMessageForm(true);
      setTitleAlert('Something Went Wrong');
      setStatusMessageAlert('error');
      setDescriptionAlert(response.originalError.message);
    }
  };

  const handleCancelAddNewUser = () => {
    setDialogFNNewUserPopup(false);
    setUsernameForm('');
    setFullnameForm('');
    setEmailForm('');
    setPasswordForm('');
    setSelectedRole('');
    setSelectedLocation('');
    setIsActiveForm(true);
    setStatusMessageForm(false);
  };

  useEffect(() => {
    // console.log('newUserDialogOpen', newUserDialogOpen);
    setNewUserDialogOpen(dialogPopupNewUserModal);
  }, [newUserDialogOpen, dialogPopupNewUserModal]);

  useEffect(() => {
    getRolesList();
    getFnLocationList();
  }, []);

  return (
    <AlertDialog
      open={newUserDialogOpen}
      onOpenChange={(open) => {
        setNewUserDialogOpen(open);
      }}
    >
      <AlertDialogContent className="max-w-lg w-full">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-blue-500" />
            Add New User
          </AlertDialogTitle>
          <AlertDialogDescription></AlertDialogDescription>
        </AlertDialogHeader>
        {statusMessageForm && (
          <AlertShowMessage
            title={titleAlert}
            description={descriptionAlert}
            statusAlertMessage={statusMessageAlert}
            onClose={() => setStatusMessageForm(false)}
          />
        )}
        <div className="grid gap-5 py-5">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <div className="col-span-3 relative">
              <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                id="name"
                onChange={(e) => setFullnameForm(e.target.value)}
                name="name"
                className="pl-9"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="username" className="text-right">
              Username
            </Label>
            <div className="col-span-3 relative">
              <BadgeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                id="username"
                onChange={(e) => setUsernameForm(e.target.value)}
                name="username"
                className="pl-9"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <div className="col-span-3 relative">
              <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-black" />
              <Input
                id="email"
                type="email"
                onChange={(e) => setEmailForm(e.target.value)}
                name="email"
                className="pl-9"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="password" className="text-right">
              Password
            </Label>
            <div className="col-span-3 relative">
              <LockIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                type="password"
                id="password"
                onChange={(e) => setPasswordForm(e.target.value)}
                name="username"
                className="pl-9"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="role" className="text-right">
              Role
            </Label>
            <div className="col-span-3">
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  {rolesDropdownList.map((role) => (
                    <SelectItem key={role.role_id} value={role.role_code}>
                      {role.role_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location_code" className="text-right">
              Location
            </Label>
            <div className="col-span-3">
              <Select
                value={selectedLocation}
                onValueChange={setSelectedLocation}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select your location" />
                </SelectTrigger>
                <SelectContent>
                  {locationsList?.map((loc) => (
                    <SelectItem key={loc.id} value={loc.code}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="is_active" className="text-right">
              Active
            </Label>
            <div className="col-span-3 flex items-center">
              <Switch
                id="is_active"
                checked={isActiveForm}
                onCheckedChange={setIsActiveForm}
                className="data-[state=checked]:bg-blue-600"
              />
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancelAddNewUser}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleAddNewSubmit}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Save Changes
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DialogPopupUser;
