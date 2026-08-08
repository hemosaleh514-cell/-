interface Props {
  text: string;
}

export function CardFooter({ text }: Props) {
  return <div className="card-renderer-footer">{text}</div>;
}
