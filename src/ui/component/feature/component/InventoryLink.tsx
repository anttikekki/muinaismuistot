import { Alert, Col, Row } from "react-bootstrap"

interface Props {
  href: string
  children: string
}

export function InventoryLink({ href, children }: Props) {
  return (
    <Row className="mt-2">
      <Col>
        <Alert variant="light" className="external-service-alert">
          <i
            className="bi bi-buildings external-service-logo fs-3 text-center"
            aria-hidden="true"
          />
          <div>
            <Alert.Link href={href} target="_blank" rel="noreferrer">
              {children}
            </Alert.Link>
          </div>
        </Alert>
      </Col>
    </Row>
  )
}
