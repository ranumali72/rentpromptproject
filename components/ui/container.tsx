interface ContainerProps {
    children: React.ReactNode;
  }
  
  const Container: React.FC<ContainerProps> = ({
    children
  }) => {
    return ( 
      <div className="mx-auto w-full px-0 sm:px-6 lg:px-8 max-w-[1350px]">
        {children}
      </div>
     );
  };
  
  export default Container;