'use client'

import * as React from 'react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGetDocument } from '@/app/lib/utils/useGetDocument'
import { useUpdateDocument } from '@/app/lib/utils/useUpdateDocument'
import {
  DatePicker,
  Form,
  Input,
  Upload,
  UploadFile,
  UploadProps,
  message,
} from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { HistoryType } from '@/app/lib/types/firebase'
import dayjs from 'dayjs'

type PageProps = {
  params: Promise<{ id: string }>
}

const Page = ({ params }: PageProps) => {
  const { id } = React.use(params)
  const router = useRouter()
  const { getDocument } = useGetDocument()
  const updateDocument = useUpdateDocument()

  const [form] = Form.useForm<HistoryType>()
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [existingImage, setExistingImage] = useState<string>('')
  const [existingAssetId, setExistingAssetId] = useState<string | undefined>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    getDocument('histories', id).then((data) => {
      if (!data) return

      form.setFieldsValue({
        ...data,
        date: data.date ? dayjs(data.date) : undefined,
      })

      if (data.image) {
        setExistingImage(data.image)
        setExistingAssetId(data.imageAssetId)
        setFileList([
          {
            uid: '1',
            name: data.image,
            status: 'done',
            url: data.image,
          },
        ])
      }
    })
  }, [id])

  const propsImage: UploadProps = {
    onRemove: () => {
      setImageFile(null)
    },
    beforeUpload: (file) => {
      setImageFile(file)
      return false
    },
    accept: 'image/*',
    maxCount: 1,
  }

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) =>
    setFileList(newFileList)

  const uploadButton = (
    <button style={{ border: 0, background: 'none' }} type="button">
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  )

  const onFinish = async (values: HistoryType) => {
    setIsSubmitting(true)

    try {
      let imageUrl = existingImage
      let imageAssetId = existingAssetId

      if (imageFile) {
        const formData = new FormData()
        formData.append('file', imageFile)

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}))
          throw new Error(errData.error || 'Image upload failed')
        }

        const data = await res.json()
        imageUrl = data.url
        imageAssetId = data.id
      }

      const date =
        values.date && typeof values.date !== 'string'
          ? (values.date as any).format('YYYY-MM-DD')
          : values.date

      const payload: Record<string, any> = {
        ...values,
        image: imageUrl,
        date,
      }

      if (imageAssetId) {
        payload.imageAssetId = imageAssetId
      }

      await updateDocument('histories', id, payload)

      message.success('History updated successfully!')
      router.push('/admin/history')
    } catch (error: any) {
      message.error('Edit History Failed: ' + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="w-full flex flex-col items-center mb-16">
      <h1 className="w-full text-center text-2xl font-bold my-8">
        Edit History
      </h1>
      <div className="w-1/2 flex justify-center">
        <Form
          layout="vertical"
          form={form}
          onFinish={onFinish}
          className="w-[75%]"
        >
          <Form.Item<HistoryType>
            name="title"
            label="Title"
            rules={[{ required: true, message: 'Please input the title!' }]}
            className="w-full mr-2"
          >
            <Input className="h-12 rounded-lg" placeholder="Title" />
          </Form.Item>

          <div className="flex">
            <Form.Item<HistoryType>
              name="image"
              label="History Image"
              className="w-1/2"
            >
              <Upload
                listType="picture-card"
                fileList={fileList}
                onChange={handleChange}
                {...propsImage}
              >
                {fileList.length >= 1 ? null : uploadButton}
              </Upload>
            </Form.Item>

            <Form.Item<HistoryType>
              name="date"
              label="Date"
              rules={[
                {
                  required: true,
                  message: 'Please input the date!',
                },
              ]}
              className="w-1/2 mr-2"
            >
              <DatePicker className="w-full h-12 rounded-lg" />
            </Form.Item>
          </div>

          <Form.Item<HistoryType>
            name="description"
            label="Description"
            rules={[
              {
                required: true,
                message: 'Please input the history description!',
              },
            ]}
          >
            <Input.TextArea
              className="h-12 rounded-lg"
              placeholder="History Description"
              rows={8}
            />
          </Form.Item>

          <Form.Item>
            <button
              className="w-full px-4 py-2 rounded-md bg-primary-pink text-white text-lg disabled:opacity-50"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Edit History'}
            </button>
          </Form.Item>
        </Form>
      </div>
    </main>
  )
}

export default Page
