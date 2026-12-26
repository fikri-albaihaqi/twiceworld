'use client'

import { useState } from 'react'
import { useAddDocument } from '@/app/lib/utils/useAddDocument'
import { useRouter } from 'next/navigation'
import {
  DatePicker,
  Form,
  Input,
  Upload,
  UploadFile,
  UploadProps,
  message,
} from 'antd'
import { HistoryType } from '@/app/lib/types/firebase'
import { PlusOutlined } from '@ant-design/icons'

const Page = () => {
  const router = useRouter()
  const [form] = Form.useForm<HistoryType>()
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const addDocument = useAddDocument()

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
    if (!imageFile) {
      message.warning('Please upload a history image!')
      return
    }

    setIsSubmitting(true)

    try {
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

      const { url, id } = await res.json()

      const date =
        values.date && typeof values.date !== 'string'
          ? (values.date as any).format('YYYY-MM-DD')
          : values.date

      await addDocument('histories', {
        ...values,
        image: url,
        imageAssetId: id,
        date,
      })

      message.success('History added successfully!')
      router.push('/admin/history')
    } catch (error: any) {
      message.error('Add History Failed: ' + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="w-full flex flex-col items-center mb-16">
      <h1 className="w-full text-center text-2xl font-bold my-8">
        Add New History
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
              rules={[
                { required: true, message: 'Please upload the history image!' },
              ]}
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
              {isSubmitting ? 'Uploading...' : 'Add History'}
            </button>
          </Form.Item>
        </Form>
      </div>
    </main>
  )
}

export default Page
