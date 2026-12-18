import type { ReactNode } from 'react'
import styled from 'styled-components'
import { Container } from '@/components/ui/Container'

/**
 * Block content for documents that need more than flat paragraphs
 * (sub-headings, bullet lists, call-out notes, comparison tables).
 * `paragraphs` stays supported so existing legal pages keep working.
 */
export type LegalBlock =
  | { readonly type: 'subheading'; readonly text: string }
  | { readonly type: 'paragraph'; readonly text: string }
  | { readonly type: 'list'; readonly items: readonly string[] }
  | { readonly type: 'ordered-list'; readonly items: readonly string[] }
  | { readonly type: 'note'; readonly text: string }
  | {
      readonly type: 'table'
      readonly columns: readonly string[]
      readonly rows: readonly (readonly string[])[]
    }

export interface LegalSection {
  readonly heading: string
  readonly paragraphs?: readonly string[]
  readonly blocks?: readonly LegalBlock[]
}

export interface LegalDoc {
  readonly title: string
  readonly updated: string
  readonly intro?: string
  /** Shown above the intro — used for app name / contact style metadata. */
  readonly meta?: readonly string[]
  /** Set false on finalised documents to hide the draft-template banner. */
  readonly draft?: boolean
  readonly sections: readonly LegalSection[]
}

/**
 * Minimal inline markup so legal copy can be transcribed verbatim from its
 * markdown source — **emphasis**, `code`, and [links](https://example.com) —
 * without pulling in a markdown renderer.
 *
 * Emphasis is rendered recursively: the terms wrap a whole clause in bold and
 * a document link sits inside it (`**[공동체 가이드라인](…)은 이 약관의
 * 일부입니다.**`). Treating that clause as flat text printed the raw brackets.
 * `pattern` is built per call, so the recursion cannot clobber its lastIndex.
 */
function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern =
    /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g
  let last = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    if (match[1] !== undefined) {
      nodes.push(<strong key={key++}>{renderInline(match[1])}</strong>)
    } else if (match[2] !== undefined) {
      nodes.push(<Code key={key++}>{match[2]}</Code>)
    } else {
      nodes.push(
        <InlineLink
          key={key++}
          href={match[4]}
          target="_blank"
          rel="noopener noreferrer"
        >
          {match[3]}
        </InlineLink>,
      )
    }
    last = match.index + match[0].length
  }
  if (last < text.length) nodes.push(text.slice(last))

  return nodes
}

function renderBlock(block: LegalBlock, key: number): ReactNode {
  switch (block.type) {
    case 'subheading':
      return <Subheading key={key}>{block.text}</Subheading>
    case 'paragraph':
      return <Paragraph key={key}>{renderInline(block.text)}</Paragraph>
    case 'note':
      return <Note key={key}>{renderInline(block.text)}</Note>
    case 'list':
      return (
        <List key={key}>
          {block.items.map((item, i) => (
            <ListItem key={i}>{renderInline(item)}</ListItem>
          ))}
        </List>
      )
    /*
     * 약관의 각 항은 번호로 서로를 가리킨다(제10조가 "제9조 제4항"을 부른다).
     * 그래서 조문 안의 항은 글머리표가 아니라 번호로 나와야 한다.
     */
    case 'ordered-list':
      return (
        <OrderedList key={key}>
          {block.items.map((item, i) => (
            <ListItem key={i}>{renderInline(item)}</ListItem>
          ))}
        </OrderedList>
      )
    case 'table':
      return (
        <TableScroll key={key}>
          <Table $cols={block.columns.length}>
            <thead>
              <tr>
                {block.columns.map((c) => (
                  <Th key={c}>{renderInline(c)}</Th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <Td key={j}>{renderInline(cell)}</Td>
                  ))}
                </tr>
              ))}
            </tbody>
          </Table>
        </TableScroll>
      )
  }
}

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <Wrapper>
      <Header>
        <Title>{doc.title}</Title>
        <Updated>시행일 · {doc.updated}</Updated>
      </Header>

      {doc.draft !== false && (
        <DraftNote>
          본 문서는 <strong>초안 템플릿</strong>입니다. 실제 사업자 정보와 정책으로
          검토·확정한 뒤 게시해 주세요. (대괄호 [ ] 표시는 채워야 할 항목)
        </DraftNote>
      )}

      {doc.intro && <Intro>{doc.intro}</Intro>}

      {doc.meta && (
        <List>
          {doc.meta.map((m, i) => (
            <ListItem key={i}>{renderInline(m)}</ListItem>
          ))}
        </List>
      )}

      {doc.sections.map((s) => (
        <Section key={s.heading}>
          <Heading>{s.heading}</Heading>
          {s.paragraphs?.map((p, i) => (
            <Paragraph key={i}>{renderInline(p)}</Paragraph>
          ))}
          {s.blocks?.map((b, i) => renderBlock(b, i))}
        </Section>
      ))}
    </Wrapper>
  )
}

const Wrapper = styled(Container)`
  max-width: 820px;
  padding-top: 72px;
  padding-bottom: 96px;

  ${({ theme }) => theme.media.mobile} {
    padding-top: 48px;
    padding-bottom: 64px;
  }
`

const Header = styled.header`
  margin-bottom: 20px;
`

const Title = styled.h1`
  font-family: ${({ theme }) => theme.fonts.serif};
  font-size: ${({ theme }) => theme.fontSizes.h2};
  font-weight: 500;
  color: ${({ theme }) => theme.colors.ink};
`

const Updated = styled.p`
  margin-top: 8px;
  font-family: ${({ theme }) => theme.fonts.sans};
  font-size: ${({ theme }) => theme.fontSizes.eyebrow};
  letter-spacing: 0.5px;
  color: ${({ theme }) => theme.colors.textSecondary};
`

const DraftNote = styled.p`
  margin-bottom: 40px;
  padding: 14px 18px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  background-color: ${({ theme }) => theme.colors.surface};
  font-family: ${({ theme }) => theme.fonts.kr};
  font-size: ${({ theme }) => theme.fontSizes.nav};
  line-height: 1.7;
  color: ${({ theme }) => theme.colors.textSecondary};
`

const Intro = styled.p`
  margin-bottom: 32px;
  font-family: ${({ theme }) => theme.fonts.kr};
  font-size: ${({ theme }) => theme.fontSizes.body};
  line-height: 1.8;
  color: ${({ theme }) => theme.colors.textSecondary};
`

const Section = styled.section`
  margin-bottom: 32px;
`

const Heading = styled.h2`
  margin-bottom: 12px;
  font-family: ${({ theme }) => theme.fonts.sans};
  font-size: ${({ theme }) => theme.fontSizes.h3};
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
`

const Paragraph = styled.p`
  margin-bottom: 8px;
  font-family: ${({ theme }) => theme.fonts.kr};
  font-size: ${({ theme }) => theme.fontSizes.body};
  line-height: 1.8;
  white-space: pre-line;
  color: ${({ theme }) => theme.colors.textSecondary};
`

const Subheading = styled.h3`
  margin-top: 24px;
  margin-bottom: 10px;
  font-family: ${({ theme }) => theme.fonts.sans};
  font-size: ${({ theme }) => theme.fontSizes.body};
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
`

const List = styled.ul`
  margin: 0 0 16px;
  padding-left: 20px;
`

const OrderedList = styled.ol`
  margin: 0 0 16px;
  padding-left: 22px;
`

const ListItem = styled.li`
  margin-bottom: 6px;
  font-family: ${({ theme }) => theme.fonts.kr};
  font-size: ${({ theme }) => theme.fontSizes.body};
  line-height: 1.8;
  color: ${({ theme }) => theme.colors.textSecondary};
`

const Note = styled.p`
  margin: 16px 0;
  padding: 14px 18px;
  border-left: 2px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
  font-family: ${({ theme }) => theme.fonts.kr};
  font-size: ${({ theme }) => theme.fontSizes.nav};
  line-height: 1.8;
  color: ${({ theme }) => theme.colors.textSecondary};
`

const InlineLink = styled.a`
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: underline;
  word-break: break-all;
`

/* Tables scroll sideways rather than squash on narrow screens. */
const TableScroll = styled.div`
  margin: 0 0 20px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`

/*
 * min-width scales with the column count so narrow tables fit a phone
 * outright and only wide ones need the sideways scroll — a fixed floor made
 * two-column tables scroll for no reason.
 */
const Table = styled.table<{ $cols: number }>`
  width: 100%;
  min-width: ${({ $cols }) => $cols * 150}px;
  border-collapse: collapse;
  font-family: ${({ theme }) => theme.fonts.kr};
  font-size: ${({ theme }) => theme.fontSizes.nav};
  line-height: 1.7;
`

/*
 * keep-all: 한국어는 음절마다 끊을 수 있어 좁은 칸에서 "그룹이 고/른 것"처럼
 * 낱말 가운데가 갈라진다. 띄어쓰기에서만 줄을 바꾸게 한다.
 */
const Th = styled.th`
  word-break: keep-all;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
  font-weight: 600;
  text-align: left;
  vertical-align: top;
  color: ${({ theme }) => theme.colors.ink};
`

const Td = styled.td`
  word-break: keep-all;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  vertical-align: top;
  color: ${({ theme }) => theme.colors.textSecondary};
`

const Code = styled.code`
  padding: 1px 4px;
  border-radius: 3px;
  background-color: ${({ theme }) => theme.colors.surface};
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.9em;
  word-break: break-all;
`
