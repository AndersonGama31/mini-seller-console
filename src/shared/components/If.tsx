import React from 'react';

interface IProps {
  condition: boolean;
  children: React.ReactNode;
}

const If = ({ condition, children }: IProps) => {
  return condition ? <>{children}</> : null;
};

export default If;
