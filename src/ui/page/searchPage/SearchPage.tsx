import React, { useCallback, useRef, useState } from "react"
import { Alert, Button, Col, Form, InputGroup, Row } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { useAppDispatch, useAppSelector } from "../../../store/hooks"
import { actions } from "../../../store/settingsSlice"
import { PageId, SearchResults } from "../../../store/storeTypes"
import { FeatureList } from "../../component/feature/FeatureList"
import { FeatureTitleClickAction } from "../../component/feature/component/FeatureCollapsePanel"
import { Page } from "../Page"

interface ResultsProps {
  searchResult?: SearchResults
}

const Results: React.FC<ResultsProps> = ({ searchResult }) => {
  const { t } = useTranslation()

  if (!searchResult) {
    return null
  }

  const { features } = searchResult
  return (
    <>
      <Row>
        <Col className="gy-3">
          <h6>
            <span>{t("search.searchResultTitle")}</span>
            <small>
              {" "}
              ({features.length} {t("search.resultCount")})
            </small>
          </h6>
        </Col>
      </Row>

      <FeatureList
        titleClickAction={FeatureTitleClickAction.ClosePageAndPinOnMap}
        features={features}
        models={[]}
      />
    </>
  )
}

export const SearchPage: React.FC = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const [searchText, setSearchText] = useState("")
  const [showSearchTextError, setShowSearchTextError] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const searchResult = useAppSelector((settings) => settings.search)
  const onSearchClick = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.stopPropagation()
      event.preventDefault()

      if (searchText.trim().length < 3) {
        setShowSearchTextError(true)
        return
      }
      setShowSearchTextError(false)
      dispatch(actions.searchFeatures(searchText))
    },
    [dispatch, searchText]
  )

  return (
    <Page
      title={t(`search.title`)}
      pageId={PageId.Search}
      onEntered={() => inputRef.current?.focus()}
    >
      <Row>
        <Col>
          <Form onSubmit={onSearchClick}>
            {showSearchTextError && (
              <Alert variant="danger">{t(`search.error`)}</Alert>
            )}

            <Form.Label htmlFor="site-search">{t("search.info")}</Form.Label>
            <InputGroup>
              <Form.Control
                id="site-search"
                aria-describedby="search-examples search-scope"
                type="text"
                ref={inputRef}
                placeholder={t(`search.placeholder`) ?? undefined}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <Button type="submit" variant="outline-secondary">
                {t(`search.searchButton`)}
              </Button>
            </InputGroup>
            <Form.Text id="search-examples" className="d-block">
              {t("search.examples")}
            </Form.Text>
            <p id="search-scope" className="mt-3 mb-0">
              {t("search.scope")}
            </p>
          </Form>
        </Col>
      </Row>

      <Results searchResult={searchResult} />
    </Page>
  )
}
