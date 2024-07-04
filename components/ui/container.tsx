interface ContainerProps {
    children: React.ReactNode;
  }
  
  const Container: React.FC<ContainerProps> = ({
    children
  }) => {
    return ( 
      <div className="mx-auto w-full max-w-[1350px] px-4">
        {children}
      </div>
     );
  };
  
  export default Container;