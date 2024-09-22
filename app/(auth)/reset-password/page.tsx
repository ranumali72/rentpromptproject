import ResetPassForm from "../../../components/ResetPassForm";


const ResetPasswordPage = () => {
  return (
    <div className="container flex pt-20 md:mt-5 flex-col items-center justify-center lg:px-0">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col items-center space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Reset Password
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your new password to reset your account password.
          </p>
        </div>

        <ResetPassForm />
      </div>
    </div>
  );
};

export default ResetPasswordPage;