import { Col } from "react-bootstrap";

const Separator = ({
  index = 0,
  array = [],
  span = 12,
  offset = 0,
  ...props
}) => {
  if (index === array.length - 1) {
    return null;
  }

  return (
    <Col xs={{ span, offset }} {...props}>
      <hr className={"my-4"} />
    </Col>
  );
};

export default Separator;
